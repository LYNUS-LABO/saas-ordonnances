#!/usr/bin/env bash
# T019 : échoue si app_user a un droit d'écriture (INSERT/UPDATE/DELETE/TRUNCATE)
# sur une table du schéma public (hors _prisma_migrations).
#
# Usage : DATABASE_URL=postgresql://... bash tests/isolation/audit-app-user-privs.sh
set -euo pipefail

if [ -z "${DATABASE_URL:-}" ]; then
  echo "Erreur : DATABASE_URL n'est pas défini." >&2
  exit 2
fi

requete="select c.relname || ' : ' || string_agg(p, ', ' order by p)
from pg_class c
cross join lateral (
  select unnest(array['INSERT','UPDATE','DELETE','TRUNCATE']) as p
) privs
where c.relnamespace = 'public'::regnamespace
  and c.relkind = 'r'
  and c.relname <> '_prisma_migrations'
  and has_table_privilege('app_user', c.oid, p)
group by c.relname
order by c.relname;"

trop="$(psql "$DATABASE_URL" -X -A -t -v ON_ERROR_STOP=1 -c "$requete")"

if [ -n "$trop" ]; then
  echo "ÉCHEC : app_user a des droits d'écriture (T019 / T011 : SELECT seul par défaut) :" >&2
  echo "$trop" | sed 's/^/  - /' >&2
  exit 1
fi

nombre="$(psql "$DATABASE_URL" -X -A -t -v ON_ERROR_STOP=1 -c \
  "select count(*) from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and relname <> '_prisma_migrations';")"
echo "OK : ${nombre} table(s) dans public ; app_user sans INSERT/UPDATE/DELETE/TRUNCATE."
