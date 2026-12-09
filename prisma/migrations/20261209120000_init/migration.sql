-- Migration initiale : table fondatrice `Clinic`, protégée par RLS.
-- Voir prisma/schema.prisma et l'audit RLS de T006 (ENABLE + FORCE).

-- CreateTable
CREATE TABLE "Clinic" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Clinic_pkey" PRIMARY KEY ("id")
);

-- Row Level Security : aucune donnée de clinique ne doit être accessible sans
-- policy adaptée. Les policies par clinic_id seront ajoutées avec les tâches
-- métier (T013) ; FORCE garantit qu'elles s'appliquent aussi au propriétaire.
ALTER TABLE "Clinic" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Clinic" FORCE ROW LEVEL SECURITY;
