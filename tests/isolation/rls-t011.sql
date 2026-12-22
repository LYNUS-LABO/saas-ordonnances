-- T011 : vérification de l'isolation RLS avec un rôle applicatif non privilégié.
-- Exécuté par tests/isolation/rls-t011.sh.
-- Tout se déroule dans une transaction annulée à la fin : aucun résidu en base.

\set ON_ERROR_STOP on

BEGIN;

-- Rôle de connexion temporaire, membre du rôle applicatif réel app_user.
DROP ROLE IF EXISTS app_test;
CREATE ROLE app_test LOGIN INHERIT IN ROLE app_user;

-- Contrôle des rôles avant de basculer vers app_test.
DO $$
DECLARE
  r record;
BEGIN
  SELECT rolcanlogin, rolsuper, rolbypassrls INTO r
  FROM pg_roles WHERE rolname = 'app_user';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'T011 : rôle app_user absent';
  END IF;
  IF r.rolsuper OR r.rolbypassrls THEN
    RAISE EXCEPTION 'T011 : app_user ne doit être ni superuser ni BYPASSRLS';
  END IF;

  SELECT rolcanlogin, rolsuper, rolbypassrls INTO r
  FROM pg_roles WHERE rolname = 'app_auth';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'T011 : rôle app_auth absent';
  END IF;
  IF r.rolcanlogin OR r.rolsuper OR r.rolbypassrls THEN
    RAISE EXCEPTION 'T011 : app_auth doit être NOLOGIN, sans superuser ni BYPASSRLS';
  END IF;

  SELECT rolsuper, rolbypassrls INTO r
  FROM pg_roles WHERE rolname = 'app_test';
  IF r.rolsuper OR r.rolbypassrls THEN
    RAISE EXCEPTION 'T011 : app_test ne doit être ni superuser ni BYPASSRLS';
  END IF;

  IF pg_has_role('app_test'::name, 'app_user'::name, 'MEMBER') IS NOT TRUE THEN
    RAISE EXCEPTION 'T011 : app_test doit hériter de app_user';
  END IF;
  IF pg_has_role('app_test'::name, 'app_auth'::name, 'MEMBER') THEN
    RAISE EXCEPTION 'T011 : app_test ne doit pas être membre de app_auth';
  END IF;
END $$;

-- Les policies attendues sont bien présentes sur les quatre tables.
DO $$
DECLARE
  n integer;
BEGIN
  SELECT count(*) INTO n
  FROM pg_policies
  WHERE schemaname = 'public'
    AND policyname IN (
      'plans_select_all',
      'clinics_select_own',
      'clinics_update_own',
      'memberships_select_own_clinic',
      'memberships_insert_own_clinic',
      'memberships_update_own_clinic',
      'users_select_self',
      'users_update_self',
      'users_auth_lookup'
    );
  IF n <> 9 THEN
    RAISE EXCEPTION 'T011 : % policies attendues trouvées au lieu de 9', n;
  END IF;

  SELECT count(DISTINCT tablename) INTO n
  FROM pg_policies
  WHERE schemaname = 'public'
    AND tablename IN ('plans', 'clinics', 'memberships', 'users');
  IF n <> 4 THEN
    RAISE EXCEPTION 'T011 : les policies ne couvrent pas les 4 tables';
  END IF;
END $$;

-- Données de deux cliniques distinctes (rôle propriétaire, avant bascule).
INSERT INTO public.clinics (id, name, city, plan_id, updated_at)
VALUES
  (
    '11111111-1111-4111-8111-111111111111',
    'Clinique A',
    'Dakar',
    (SELECT id FROM public.plans WHERE code = 'free'),
    CURRENT_TIMESTAMP
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    'Clinique B',
    'Abidjan',
    (SELECT id FROM public.plans WHERE code = 'free'),
    CURRENT_TIMESTAMP
  );

INSERT INTO public.users (id, name, email, updated_at)
VALUES
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'Alice A',
    'alice@example.com',
    CURRENT_TIMESTAMP
  ),
  (
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    'Bob B',
    'bob@example.com',
    CURRENT_TIMESTAMP
  );

INSERT INTO public.memberships (id, clinic_id, user_id, roles, status, updated_at)
VALUES
  (
    'a1111111-1111-4111-8111-111111111111',
    '11111111-1111-4111-8111-111111111111',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    ARRAY['administration']::public.membership_role[],
    'active',
    CURRENT_TIMESTAMP
  ),
  (
    'b2222222-2222-4222-8222-222222222222',
    '22222222-2222-4222-8222-222222222222',
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    ARRAY['medecin']::public.membership_role[],
    'active',
    CURRENT_TIMESTAMP
  );

-- Bascule vers le rôle applicatif réel : plus aucun privilège de propriétaire.
SET LOCAL SESSION AUTHORIZATION app_test;

-- Privilèges : lecture seule, aucune écriture implicite.
DO $$
BEGIN
  IF NOT has_table_privilege('public.plans', 'SELECT')
     OR NOT has_table_privilege('public.clinics', 'SELECT')
     OR NOT has_table_privilege('public.memberships', 'SELECT')
     OR NOT has_table_privilege('public.users', 'SELECT') THEN
    RAISE EXCEPTION 'T011 : app_test doit pouvoir lire les 4 tables';
  END IF;

  IF has_table_privilege('public.plans', 'INSERT')
     OR has_table_privilege('public.plans', 'UPDATE')
     OR has_table_privilege('public.plans', 'DELETE')
     OR has_table_privilege('public.clinics', 'INSERT')
     OR has_table_privilege('public.clinics', 'UPDATE')
     OR has_table_privilege('public.clinics', 'DELETE')
     OR has_table_privilege('public.memberships', 'INSERT')
     OR has_table_privilege('public.memberships', 'UPDATE')
     OR has_table_privilege('public.memberships', 'DELETE')
     OR has_table_privilege('public.users', 'INSERT')
     OR has_table_privilege('public.users', 'UPDATE')
     OR has_table_privilege('public.users', 'DELETE') THEN
    RAISE EXCEPTION 'T011 : app_test possède un privilège d''écriture non prévu';
  END IF;
END $$;

-- Contexte clinique A / utilisateur A.
SELECT set_config('app.clinic_id', '11111111-1111-4111-8111-111111111111', false);
SELECT set_config('app.user_id', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', false);

DO $$
DECLARE
  n integer;
BEGIN
  SELECT count(*) INTO n FROM public.clinics;
  IF n <> 1 THEN
    RAISE EXCEPTION 'T011 : clinique A voit % cliniques au lieu de 1', n;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.clinics
    WHERE id = '11111111-1111-4111-8111-111111111111'
  ) THEN
    RAISE EXCEPTION 'T011 : clinique A ne voit pas sa propre ligne';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.clinics
    WHERE id = '22222222-2222-4222-8222-222222222222'
  ) THEN
    RAISE EXCEPTION 'T011 : clinique A voit la clinique B';
  END IF;

  SELECT count(*) INTO n FROM public.memberships;
  IF n <> 1 THEN
    RAISE EXCEPTION 'T011 : clinique A voit % memberships au lieu de 1', n;
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.memberships
    WHERE clinic_id = '22222222-2222-4222-8222-222222222222'
  ) THEN
    RAISE EXCEPTION 'T011 : clinique A voit un membership de clinique B';
  END IF;

  SELECT count(*) INTO n FROM public.users;
  IF n <> 1 THEN
    RAISE EXCEPTION 'T011 : utilisateur A voit % profils au lieu de 1', n;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
  ) THEN
    RAISE EXCEPTION 'T011 : utilisateur A ne voit pas son profil';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.users
    WHERE id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
  ) THEN
    RAISE EXCEPTION 'T011 : utilisateur A voit le profil de B';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.plans WHERE code = 'free')
     OR NOT EXISTS (SELECT 1 FROM public.plans WHERE code = 'standard') THEN
    RAISE EXCEPTION 'T011 : les offres de référence ne sont pas toutes visibles';
  END IF;

  IF app.current_clinic_id() IS DISTINCT FROM '11111111-1111-4111-8111-111111111111'::uuid THEN
    RAISE EXCEPTION 'T011 : app.current_clinic_id() incorrect';
  END IF;
  IF app.current_user_id() IS DISTINCT FROM 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'::uuid THEN
    RAISE EXCEPTION 'T011 : app.current_user_id() incorrect';
  END IF;
END $$;

-- Contexte clinique B / utilisateur B.
SELECT set_config('app.clinic_id', '22222222-2222-4222-8222-222222222222', false);
SELECT set_config('app.user_id', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', false);

DO $$
DECLARE
  n integer;
BEGIN
  SELECT count(*) INTO n FROM public.clinics;
  IF n <> 1 THEN
    RAISE EXCEPTION 'T011 : clinique B voit % cliniques au lieu de 1', n;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.clinics
    WHERE id = '22222222-2222-4222-8222-222222222222'
  ) THEN
    RAISE EXCEPTION 'T011 : clinique B ne voit pas sa propre ligne';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.clinics
    WHERE id = '11111111-1111-4111-8111-111111111111'
  ) THEN
    RAISE EXCEPTION 'T011 : clinique B voit la clinique A';
  END IF;

  SELECT count(*) INTO n FROM public.memberships;
  IF n <> 1 THEN
    RAISE EXCEPTION 'T011 : clinique B voit % memberships au lieu de 1', n;
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.memberships
    WHERE clinic_id = '11111111-1111-4111-8111-111111111111'
  ) THEN
    RAISE EXCEPTION 'T011 : clinique B voit un membership de clinique A';
  END IF;

  SELECT count(*) INTO n FROM public.users;
  IF n <> 1 THEN
    RAISE EXCEPTION 'T011 : utilisateur B voit % profils au lieu de 1', n;
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.users
    WHERE id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
  ) THEN
    RAISE EXCEPTION 'T011 : utilisateur B voit le profil de A';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.plans WHERE code = 'free')
     OR NOT EXISTS (SELECT 1 FROM public.plans WHERE code = 'standard') THEN
    RAISE EXCEPTION 'T011 : les offres de référence ne sont pas toutes visibles';
  END IF;
END $$;

-- Sans contexte de session : aucune ligne de clinique, mais les offres restent lisibles.
SELECT set_config('app.clinic_id', '', false);
SELECT set_config('app.user_id', '', false);

DO $$
DECLARE
  n integer;
BEGIN
  IF app.current_clinic_id() IS NOT NULL THEN
    RAISE EXCEPTION 'T011 : app.current_clinic_id() doit être NULL sans contexte';
  END IF;
  IF app.current_user_id() IS NOT NULL THEN
    RAISE EXCEPTION 'T011 : app.current_user_id() doit être NULL sans contexte';
  END IF;

  SELECT count(*) INTO n FROM public.clinics;
  IF n <> 0 THEN
    RAISE EXCEPTION 'T011 : % cliniques visibles sans contexte', n;
  END IF;
  SELECT count(*) INTO n FROM public.memberships;
  IF n <> 0 THEN
    RAISE EXCEPTION 'T011 : % memberships visibles sans contexte', n;
  END IF;
  SELECT count(*) INTO n FROM public.users;
  IF n <> 0 THEN
    RAISE EXCEPTION 'T011 : % utilisateurs visibles sans contexte', n;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.plans WHERE code = 'free')
     OR NOT EXISTS (SELECT 1 FROM public.plans WHERE code = 'standard') THEN
    RAISE EXCEPTION 'T011 : les offres de référence ne sont pas toutes visibles sans contexte';
  END IF;
END $$;

-- Recherche pré-authentification : e-mail exact, même sans clinique connue.
DO $$
DECLARE
  n integer;
  v_id uuid;
  v_email text;
  v_verified boolean;
  v_two_factor boolean;
BEGIN
  SELECT count(*) INTO n
  FROM app.find_user_for_auth('bob@example.com');
  IF n <> 1 THEN
    RAISE EXCEPTION 'T011 : lookup pré-auth retourne % lignes au lieu de 1', n;
  END IF;

  SELECT id, email, email_verified, two_factor_enabled
  INTO v_id, v_email, v_verified, v_two_factor
  FROM app.find_user_for_auth('bob@example.com');
  IF v_id <> 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'::uuid THEN
    RAISE EXCEPTION 'T011 : lookup pré-auth mauvais identifiant';
  END IF;
  IF v_email <> 'bob@example.com' THEN
    RAISE EXCEPTION 'T011 : lookup pré-auth mauvais e-mail';
  END IF;
  IF v_verified IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'T011 : lookup pré-auth email_verified inattendu';
  END IF;
  IF v_two_factor IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'T011 : lookup pré-auth two_factor_enabled inattendu';
  END IF;

  SELECT count(*) INTO n
  FROM app.find_user_for_auth('BOB@EXAMPLE.COM');
  IF n <> 0 THEN
    RAISE EXCEPTION 'T011 : lookup pré-auth doit être exact sur la casse';
  END IF;

  SELECT count(*) INTO n
  FROM app.find_user_for_auth('inconnu@example.com');
  IF n <> 0 THEN
    RAISE EXCEPTION 'T011 : lookup pré-auth retourne un inconnu';
  END IF;
END $$;

-- Aucune écriture possible avec le rôle applicatif en T011.
DO $$
BEGIN
  BEGIN
    INSERT INTO public.clinics (id, name, city, plan_id, updated_at)
    VALUES (
      '33333333-3333-4333-8333-333333333333',
      'X',
      'X',
      (SELECT id FROM public.plans WHERE code = 'free'),
      CURRENT_TIMESTAMP
    );
    RAISE EXCEPTION 'T011 : INSERT clinics autorisé à tort';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;

  BEGIN
    UPDATE public.clinics SET name = 'X'
    WHERE id = '11111111-1111-4111-8111-111111111111';
    RAISE EXCEPTION 'T011 : UPDATE clinics autorisé à tort';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;

  BEGIN
    INSERT INTO public.memberships (id, clinic_id, user_id, roles, status, updated_at)
    VALUES (
      '33333333-3333-4333-8333-333333333333',
      '11111111-1111-4111-8111-111111111111',
      'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      ARRAY['medecin']::public.membership_role[],
      'active',
      CURRENT_TIMESTAMP
    );
    RAISE EXCEPTION 'T011 : INSERT memberships autorisé à tort';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;

  BEGIN
    UPDATE public.users SET name = 'X'
    WHERE id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
    RAISE EXCEPTION 'T011 : UPDATE users autorisé à tort';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END $$;

ROLLBACK;

\echo 'OK : isolation RLS T011 vérifiée avec le rôle applicatif.'
