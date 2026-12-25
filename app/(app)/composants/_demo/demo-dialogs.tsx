"use client";

import { toast } from "sonner";
import { Ban, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";

const attendre = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function DemoToasts() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="outline" onClick={() => toast.success("Ordonnance ORD-2026-00042 créée.")}>
        Succès
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.info("Le PDF est prêt.", { description: "Format A5." })}
      >
        Information
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.warning("Plus que 1 ordonnance aujourd'hui avec l'offre Gratuit.")}
      >
        Avertissement
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.error("Impossible d'enregistrer. Réessayez dans un instant.")}
      >
        Erreur
      </Button>
    </div>
  );
}

export function DemoDialogs() {
  return (
    <div className="flex flex-wrap gap-3">
      <ConfirmDialog
        trigger={<Button variant="outline">Archiver un médicament</Button>}
        title="Archiver « Amoxicilline 500 mg » ?"
        description="Il ne sera plus proposé à la rédaction. Les ordonnances existantes ne changent pas."
        confirmLabel="Archiver"
        onConfirm={async () => {
          await attendre(800);
          toast.success("Médicament archivé.");
        }}
      />
      <ConfirmDialog
        trigger={
          <Button variant="destructive">
            <UserX data-icon="inline-start" aria-hidden />
            Désactiver un utilisateur
          </Button>
        }
        title="Désactiver ce compte ?"
        description="La personne ne pourra plus se connecter. Son historique reste visible dans le journal d'audit."
        confirmLabel="Désactiver"
        destructive
        onConfirm={async () => {
          await attendre(800);
          toast.success("Compte désactivé.");
        }}
      />
      <ConfirmDialog
        trigger={
          <Button variant="outline">
            <Ban data-icon="inline-start" aria-hidden />
            Action qui échoue
          </Button>
        }
        title="Simuler une erreur du serveur ?"
        description="Le dialogue reste ouvert quand l'action renvoie false."
        confirmLabel="Essayer"
        onConfirm={async () => {
          await attendre(600);
          toast.error("Le serveur n'a pas répondu. Réessayez.");
          return false;
        }}
      />
    </div>
  );
}
