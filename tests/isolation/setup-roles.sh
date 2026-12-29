#!/usr/bin/env bash
# T019 : pose les rôles migrator / app_user / app_auth avant migrate deploy.
#
# Usage :
#   ADMIN_DATABASE_URL=postgresql://postgres:... bash tests/isolation/setup-roles.sh
#   ADMIN_DATABASE_URL=... T019_CI=1 bash tests/isolation/setup-roles.sh   # mot de passe jetable en CI
set -euo pipefail

if [ -z "${ADMIN_DATABASE_URL:-}" ]; then
  echo "Erreur : ADMIN_DATABASE_URL n'est pas défini." >&2
  exit 2
fi

dossier="$(cd "$(dirname "$0")" && pwd)"
opts=(-X -v ON_ERROR_STOP=1)

if [ "${T019_CI:-}" = "1" ]; then
  opts+=(-c "select set_config('app.t019_ci', '1', false)")
fi

psql "$ADMIN_DATABASE_URL" "${opts[@]}" -f "$dossier/setup-roles.sql"
echo "OK : rôles T019 prêts (migrator, app_user, app_auth)."
