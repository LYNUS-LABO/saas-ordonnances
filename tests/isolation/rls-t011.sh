#!/usr/bin/env bash
# T011 : vérifie l'isolation RLS avec un rôle applicatif non privilégié.
#
# Usage : DATABASE_URL=postgresql://... bash tests/isolation/rls-t011.sh
#
# - La base doit avoir reçu toutes les migrations Prisma.
# - Le script crée un rôle de connexion temporaire app_test (membre de app_user),
#   teste l'isolation entre deux cliniques, puis annule tout (ROLLBACK).
# - Aucune donnée ni aucun rôle ne reste en base.
set -euo pipefail

if [ -z "${DATABASE_URL:-}" ]; then
  echo "Erreur : DATABASE_URL n'est pas défini." >&2
  exit 2
fi

dossier="$(cd "$(dirname "$0")" && pwd)"

psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f "$dossier/rls-t011.sql"
