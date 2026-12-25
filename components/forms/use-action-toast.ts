"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import type { FormState } from "@/lib/form-state";

/**
 * Affiche le message d'une action en toast à chaque nouveau résultat.
 * Par défaut, seuls les succès : dans un formulaire, les erreurs restent affichées sur place
 * (<FormAlert> et erreurs de champ). `showErrors` sert aux actions sans formulaire.
 */
export function useActionToast(state: FormState, { showErrors = false } = {}) {
  useEffect(() => {
    if (!state.message) return;
    if (state.status === "success") toast.success(state.message);
    if (state.status === "error" && showErrors) toast.error(state.message);
  }, [state, showErrors]);
}
