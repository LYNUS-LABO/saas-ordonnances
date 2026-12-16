-- T010 : schéma de base (plans, clinics, users, memberships).
-- Généré par prisma migrate diff, complété à la main pour les offres et la RLS.

-- CreateEnum
CREATE TYPE "membership_role" AS ENUM ('administration', 'medecin_chef', 'medecin', 'secretariat');

-- CreateEnum
CREATE TYPE "membership_status" AS ENUM ('invited', 'active', 'disabled');

-- CreateEnum
CREATE TYPE "plan_status" AS ENUM ('active', 'trialing', 'expired');

-- CreateEnum
CREATE TYPE "print_format" AS ENUM ('A5', 'A4');

-- AlterTable
ALTER TABLE "clinics" ADD COLUMN     "address" TEXT,
ADD COLUMN     "city" TEXT NOT NULL,
ADD COLUMN     "dpa_accepted_at" TIMESTAMPTZ(3),
ADD COLUMN     "dpa_version" TEXT,
ADD COLUMN     "email" TEXT,
ADD COLUMN     "footer_note" TEXT,
ADD COLUMN     "logo_path" TEXT,
ADD COLUMN     "phone" TEXT,
ADD COLUMN     "plan_id" UUID NOT NULL,
ADD COLUMN     "plan_status" "plan_status" NOT NULL DEFAULT 'active',
ADD COLUMN     "print_format" "print_format" NOT NULL DEFAULT 'A5',
ADD COLUMN     "specialty" TEXT,
ADD COLUMN     "suspended_at" TIMESTAMPTZ(3),
ADD COLUMN     "trial_ends_at" TIMESTAMPTZ(3),
ALTER COLUMN "id" SET DEFAULT gen_random_uuid(),
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ(3),
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ(3);

-- CreateTable
CREATE TABLE "plans" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "max_users" INTEGER,
    "max_products" INTEGER,
    "max_rx_month" INTEGER,
    "max_rx_day" INTEGER,
    "price_month" INTEGER,
    "price_year" INTEGER,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "email_verified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "title" TEXT,
    "order_number" TEXT,
    "two_factor_enabled" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "memberships" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "clinic_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "roles" "membership_role"[],
    "status" "membership_status" NOT NULL DEFAULT 'invited',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "memberships_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "plans_code_key" ON "plans"("code");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "memberships_user_id_idx" ON "memberships"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "memberships_clinic_id_user_id_key" ON "memberships"("clinic_id", "user_id");

-- CreateIndex
CREATE INDEX "clinics_plan_id_idx" ON "clinics"("plan_id");

-- AddForeignKey
ALTER TABLE "clinics" ADD CONSTRAINT "clinics_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_clinic_id_fkey" FOREIGN KEY ("clinic_id") REFERENCES "clinics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Un membre a toujours au moins un rôle (rôles cumulables, requirements §4).
ALTER TABLE "memberships"
  ADD CONSTRAINT "memberships_roles_not_empty"
  CHECK ("roles" IS NOT NULL AND cardinality("roles") > 0);

-- Offres de référence (données de configuration, pas des données fictives).
-- Gratuit : limites décidées le 2026-11-27 (1 utilisateur, 30 produits,
-- 100 ordonnances par mois, 5 par jour). Standard : limites et prix à fixer (Q12).
INSERT INTO "plans" ("code", "name", "max_users", "max_products", "max_rx_month", "max_rx_day", "price_month", "price_year", "updated_at")
VALUES
  ('free', 'Gratuit', 1, 30, 100, 5, 0, 0, CURRENT_TIMESTAMP),
  ('standard', 'Standard', NULL, NULL, NULL, NULL, NULL, NULL, CURRENT_TIMESTAMP);

-- Row Level Security : activée et forcée sur chaque table (audit RLS de la CI).
-- Sans policy, app_user ne voit rien : les policies par clinic_id viennent avec T011.
ALTER TABLE "plans" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "plans" FORCE ROW LEVEL SECURITY;
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "users" FORCE ROW LEVEL SECURITY;
ALTER TABLE "memberships" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "memberships" FORCE ROW LEVEL SECURITY;
-- "clinics" : déjà activée et forcée par la migration initiale.
