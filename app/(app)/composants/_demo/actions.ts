"use server";

import type { FormState } from "@/lib/form-state";
import { isDemoAllowed } from "@/lib/infra/deployment";

/**
 * Action de démonstration : valide la saisie et ne sauvegarde rien.
 * Les vraies actions vivent dans server/ et valident avec les schémas Zod partagés.
 */
export async function enregistrerPatientDemo(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!isDemoAllowed()) {
    return { status: "error", message: "Démonstration indisponible dans cet environnement." };
  }

  const values = {
    nom: String(formData.get("nom") ?? "").trim(),
    telephone: String(formData.get("telephone") ?? "").trim(),
    notes: String(formData.get("notes") ?? "").trim(),
  };

  const fieldErrors: Record<string, string[]> = {};
  if (values.nom.length < 2) {
    fieldErrors.nom = ["Indiquez le nom du patient (2 caractères au moins)."];
  }
  if (values.telephone && !/^\+?[0-9 ]{8,20}$/.test(values.telephone)) {
    fieldErrors.telephone = ["Numéro invalide. Exemple : +229 01 97 00 00 00."];
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", message: "Vérifiez les champs en rouge.", fieldErrors, values };
  }

  await new Promise((resolve) => setTimeout(resolve, 600));
  return {
    status: "success",
    message: `Patient « ${values.nom} » enregistré (démonstration : rien n'est sauvegardé).`,
  };
}
