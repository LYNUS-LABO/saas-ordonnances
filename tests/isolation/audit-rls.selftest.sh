#!/usr/bin/env bash
# Auto-test du script d'audit RLS : prouve qu'il échoue quand il le doit.
# Crée une base temporaire, y teste 4 cas, puis la supprime.
#
# Usage : ADMIN_DATABASE_URL=postgresql://user:pass@host:5432/postgres bash tests/isolation/audit-rls.selftest.sh
# (le rôle doit avoir le droit CREATE DATABASE : base jetable uniquement, jamais Supabase)
set -euo pipefail

: "${ADMIN_DATABASE_URL:?ADMIN_DATABASE_URL est requis}"
dossier="$(cd "$(dirname "$0")" && pwd)"
base="rls_selftest_$$"
# Remplace le nom de base à la fin de l'URL (…/postgres -> …/rls_selftest_N).
url_test="${ADMIN_DATABASE_URL%/*}/${base}"

psql "$ADMIN_DATABASE_URL" -X -q -v ON_ERROR_STOP=1 -c "create database ${base};"
trap 'psql "$ADMIN_DATABASE_URL" -X -q -c "drop database if exists ${base};" >/dev/null' EXIT

sql() { psql "$url_test" -X -q -v ON_ERROR_STOP=1 -c "$1"; }
attendre() { # $1 = code attendu, $2 = description
  set +e
  DATABASE_URL="$url_test" bash "$dossier/audit-rls.sh" >/dev/null 2>&1
  code=$?
  set -e
  if [ "$code" -ne "$1" ]; then
    echo "AUTO-TEST ÉCHOUÉ : $2 (code $code, attendu $1)" >&2
    exit 1
  fi
  echo "ok - $2"
}

attendre 0 "base vide : passe"
sql "create table _prisma_migrations (id int);"
attendre 0 "_prisma_migrations sans RLS : ignorée"
sql "create table patient (id int, clinic_id int);"
attendre 1 "table sans RLS : échoue"
sql "alter table patient enable row level security;"
attendre 1 "RLS activé mais pas forcé : échoue"
sql "alter table patient force row level security;"
attendre 0 "RLS activé et forcé : passe"
echo "Auto-test de l'audit RLS : tout est OK."
