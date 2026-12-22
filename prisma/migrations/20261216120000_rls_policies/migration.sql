-- T011 : isolation des données entre cliniques par Row Level Security.
--
-- Contrat de session, fixé par le serveur (jamais par une donnée navigateur) :
--   app.clinic_id -> UUID de la clinique active ;
--   app.user_id   -> UUID de la personne authentifiée.
-- Sans valeur, les helpers renvoient NULL et aucune ligne de clinique n'est visible.
--
-- T011 pose uniquement l'isolation. Les règles métier de rôles et les GRANT
-- d'écriture seront ajoutés avec les permissions : le rôle applicatif ne reçoit
-- ici que SELECT et EXECUTE, afin qu'une simple appartenance à une clinique ne
-- donne aucun droit d'écriture implicite.
--
-- Rôles techniques (NOLOGIN, sans identifiant ni mot de passe) :
--   app_user : rôle applicatif ; l'environnement peut créer un rôle de connexion
--              qui en hérite ;
--   app_auth : rôle technique propriétaire de la fonction de recherche
--              pré-authentification, avec un accès limité à public.users.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_user') THEN
    EXECUTE 'CREATE ROLE app_user NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_auth') THEN
    EXECUTE 'CREATE ROLE app_auth NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS';
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_roles
    WHERE rolname = 'app_user' AND (rolsuper OR rolbypassrls)
  ) THEN
    RAISE EXCEPTION 'T011 : app_user ne doit être ni superuser ni BYPASSRLS';
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_roles
    WHERE rolname = 'app_auth' AND (rolcanlogin OR rolsuper OR rolbypassrls)
  ) THEN
    RAISE EXCEPTION 'T011 : app_auth doit être NOLOGIN, sans superuser ni BYPASSRLS';
  END IF;

  IF pg_has_role('app_user'::name, 'app_auth'::name, 'MEMBER') THEN
    RAISE EXCEPTION 'T011 : app_user ne doit pas être membre de app_auth';
  END IF;

  IF pg_has_role('app_auth'::name, 'app_user'::name, 'MEMBER') THEN
    RAISE EXCEPTION 'T011 : app_auth ne doit pas être membre de app_user';
  END IF;
END $$;

CREATE SCHEMA IF NOT EXISTS app;

REVOKE ALL ON SCHEMA app FROM PUBLIC;
GRANT USAGE ON SCHEMA app TO app_user, app_auth;
GRANT USAGE ON SCHEMA public TO app_user, app_auth;

-- Helpers de lecture du contexte de session. Si la valeur est absente ou vide,
-- le helper renvoie NULL : la policy échoue donc fermée.
CREATE OR REPLACE FUNCTION app.current_clinic_id()
RETURNS uuid
LANGUAGE sql
STABLE
SET search_path = pg_catalog
AS $$
  SELECT NULLIF(current_setting('app.clinic_id', true), '')::uuid
$$;

CREATE OR REPLACE FUNCTION app.current_user_id()
RETURNS uuid
LANGUAGE sql
STABLE
SET search_path = pg_catalog
AS $$
  SELECT NULLIF(current_setting('app.user_id', true), '')::uuid
$$;

REVOKE ALL ON FUNCTION app.current_clinic_id() FROM PUBLIC;
REVOKE ALL ON FUNCTION app.current_user_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.current_clinic_id() TO app_user;
GRANT EXECUTE ON FUNCTION app.current_user_id() TO app_user;

-- Recherche pré-authentification : avant de connaître la clinique, la connexion
-- doit retrouver une personne par son adresse e-mail exacte. La fonction ne
-- renvoie que les informations nécessaires à l'authentification.
CREATE OR REPLACE FUNCTION app.find_user_for_auth(p_email text)
RETURNS TABLE (
  id uuid,
  email text,
  email_verified boolean,
  two_factor_enabled boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
  SELECT u.id, u.email, u.email_verified, u.two_factor_enabled
  FROM public.users AS u
  WHERE u.email = p_email
$$;

REVOKE ALL ON FUNCTION app.find_user_for_auth(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.find_user_for_auth(text) TO app_user;

-- app_auth n'a que SELECT sur users, et une policy dédiée lui permet cette seule
-- lecture malgré la RLS forcée. Il n'est ni LOGIN, ni superuser, ni BYPASSRLS.
GRANT SELECT ON public.users TO app_auth;

CREATE POLICY users_auth_lookup ON public.users
  FOR SELECT
  TO app_auth
  USING (true);

GRANT CREATE ON SCHEMA app TO app_auth;
ALTER FUNCTION app.find_user_for_auth(text) OWNER TO app_auth;
REVOKE CREATE ON SCHEMA app FROM app_auth;

-- Policies de lecture (isolation par clinique).
CREATE POLICY plans_select_all ON public.plans
  FOR SELECT
  TO PUBLIC
  USING (true);

CREATE POLICY clinics_select_own ON public.clinics
  FOR SELECT
  TO PUBLIC
  USING (id = app.current_clinic_id());

CREATE POLICY memberships_select_own_clinic ON public.memberships
  FOR SELECT
  TO PUBLIC
  USING (clinic_id = app.current_clinic_id());

CREATE POLICY users_select_self ON public.users
  FOR SELECT
  TO PUBLIC
  USING (id = app.current_user_id());

-- Policies d'écriture : elles fixent dès maintenant la contrainte d'isolation
-- pour les futures écritures. Aucun GRANT INSERT/UPDATE/DELETE n'est accordé en
-- T011 : les droits seront ouverts avec les règles de rôles métier.
CREATE POLICY clinics_update_own ON public.clinics
  FOR UPDATE
  TO PUBLIC
  USING (id = app.current_clinic_id())
  WITH CHECK (id = app.current_clinic_id());

CREATE POLICY memberships_insert_own_clinic ON public.memberships
  FOR INSERT
  TO PUBLIC
  WITH CHECK (clinic_id = app.current_clinic_id());

CREATE POLICY memberships_update_own_clinic ON public.memberships
  FOR UPDATE
  TO PUBLIC
  USING (clinic_id = app.current_clinic_id())
  WITH CHECK (clinic_id = app.current_clinic_id());

CREATE POLICY users_update_self ON public.users
  FOR UPDATE
  TO PUBLIC
  USING (id = app.current_user_id())
  WITH CHECK (id = app.current_user_id());

-- Privilèges de lecture du rôle applicatif. Aucun privilège d'écriture.
GRANT SELECT ON public.plans, public.clinics, public.memberships, public.users TO app_user;
