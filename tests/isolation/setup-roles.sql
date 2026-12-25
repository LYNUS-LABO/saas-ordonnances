-- T019 : rôles techniques pour les migrations et l'application.
--
-- À exécuter en tant que superutilisateur (ou rôle capable de CREATE ROLE)
-- AVANT `prisma migrate deploy` en tant que `migrator`.
--
-- - migrator : applique les migrations ; propriétaire des tables ; sans BYPASSRLS.
-- - app_user : rôle applicatif ; lecture seule par défaut (SELECT).
-- - app_auth : propriétaire de la recherche pré-auth (T011) ; NOLOGIN.
--
-- Idempotent : safe à relancer. Mot de passe jetable seulement si app.t019_ci = '1'.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'migrator') THEN
    EXECUTE $c$
      CREATE ROLE migrator
        LOGIN
        NOSUPERUSER
        NOCREATEDB
        NOCREATEROLE
        NOINHERIT
        NOBYPASSRLS
    $c$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_user') THEN
    EXECUTE $c$
      CREATE ROLE app_user
        NOLOGIN
        NOSUPERUSER
        NOCREATEDB
        NOCREATEROLE
        NOINHERIT
        NOBYPASSRLS
    $c$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_auth') THEN
    EXECUTE $c$
      CREATE ROLE app_auth
        NOLOGIN
        NOSUPERUSER
        NOCREATEDB
        NOCREATEROLE
        NOINHERIT
        NOBYPASSRLS
    $c$;
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_roles
    WHERE rolname = 'migrator' AND (rolsuper OR rolbypassrls OR rolcreaterole)
  ) THEN
    RAISE EXCEPTION 'T019 : migrator ne doit être ni superuser, ni BYPASSRLS, ni CREATEROLE';
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_roles
    WHERE rolname = 'app_user' AND (rolsuper OR rolbypassrls)
  ) THEN
    RAISE EXCEPTION 'T019 : app_user ne doit être ni superuser ni BYPASSRLS';
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_roles
    WHERE rolname = 'app_auth' AND (rolcanlogin OR rolsuper OR rolbypassrls)
  ) THEN
    RAISE EXCEPTION 'T019 : app_auth doit être NOLOGIN, sans superuser ni BYPASSRLS';
  END IF;

  IF pg_has_role('app_user'::name, 'app_auth'::name, 'MEMBER')
     OR pg_has_role('app_auth'::name, 'app_user'::name, 'MEMBER') THEN
    RAISE EXCEPTION 'T019 : app_user et app_auth ne doivent pas être membres l''un de l''autre';
  END IF;
END $$;

COMMENT ON ROLE migrator IS
  'T019 : applique les migrations Prisma (propriétaire des tables). Jamais utilisé par l''application.';
COMMENT ON ROLE app_user IS
  'Rôle applicatif. Hérité par le rôle de connexion de l''environnement.';
COMMENT ON ROLE app_auth IS
  'T011 : propriétaire de app.find_user_for_auth. NOLOGIN, sans BYPASSRLS.';

-- Droits nécessaires au premier déploiement (CREATE SCHEMA IF NOT EXISTS "public").
GRANT USAGE, CREATE ON SCHEMA public TO migrator;
DO $$
BEGIN
  EXECUTE format('GRANT CREATE ON DATABASE %I TO migrator', current_database());
END $$;

GRANT USAGE ON SCHEMA public TO app_user, app_auth;

-- Permet à l'admin de la session (postgres en CI) de basculer en migrator
-- pour poser les default privileges, sans hériter de ses droits en permanence.
GRANT migrator TO CURRENT_USER WITH SET TRUE, INHERIT FALSE;

-- T011 : la migration rls_policies fait « ALTER FUNCTION ... OWNER TO app_auth ».
-- Pour cela, migrator doit pouvoir SET ROLE app_auth (sans hériter de ses droits).
GRANT app_auth TO migrator WITH SET TRUE, INHERIT FALSE;

-- Mot de passe jetable en CI uniquement (base détruite avec le job).
DO $$
BEGIN
  IF current_setting('app.t019_ci', true) = '1' THEN
    EXECUTE $c$ALTER ROLE migrator WITH PASSWORD 'migrator'$c$;
  END IF;
END $$;

-- Default privileges : SELECT seul pour app_user (aligné T011 : pas d'écriture
-- implicite). INSERT/UPDATE/DELETE seront accordés table par table plus tard.
SET ROLE migrator;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT ON TABLES TO app_user;
RESET ROLE;
