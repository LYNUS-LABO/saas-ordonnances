#!/usr/bin/env bash
# Audit RLS : échoue si une table du schéma `public` n'a pas le RLS activé ET forcé.
#
# Usage : DATABASE_URL=postgresql://... bash tests/isolation/audit-rls.sh
#
# - Utilise `psql` (présent sur les runners GitHub et dans tout client PostgreSQL).
# - `_prisma_migrations` est exclue : c'est la table technique de Prisma, elle ne
#   contient aucune donnée de clinique.
# - Ne modifie rien dans la base : lecture seule.
set -euo pipefail

if [ -z "${DATABASE_URL:-}" ]; then
  echo "Erreur : DATABASE_URL n'est pas défini." >&2
  exit 2
fi

requete="select relname
from pg_class
where relnamespace = 'public'::regnamespace
  and relkind = 'r'
  and relname <> '_prisma_migrations'
  and (not relrowsecurity or not relforcerowsecurity)
order by relname;"

# -X : ignore ~/.psqlrc, -A -t : sortie brute (une table par ligne), ON_ERROR_STOP : échoue si SQL invalide.
tables_non_protegees="$(psql "$DATABASE_URL" -X -A -t -v ON_ERROR_STOP=1 -c "$requete")"

if [ -n "$tables_non_protegees" ]; then
  echo "ÉCHEC : tables du schéma public sans RLS activé et forcé :" >&2
  echo "$tables_non_protegees" | sed 's/^/  - /' >&2
  echo "Correctif : ALTER TABLE <table> ENABLE ROW LEVEL SECURITY; ALTER TABLE <table> FORCE ROW LEVEL SECURITY; + une policy sur clinic_id." >&2
  exit 1
fi

nombre="$(psql "$DATABASE_URL" -X -A -t -v ON_ERROR_STOP=1 -c "select count(*) from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and relname <> '_prisma_migrations';")"
echo "OK : ${nombre} table(s) dans public, toutes avec RLS activé et forcé."
