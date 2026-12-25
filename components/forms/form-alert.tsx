import { CircleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FormState } from "@/lib/form-state";

/**
 * Erreur globale d'un formulaire (par exemple « Vérifiez les champs en rouge »), au-dessus des champs.
 * Les succès s'affichent en toast (useActionToast), pas ici.
 * L'icône et le texte portent le sens : jamais la couleur seule (charte).
 */
export function FormAlert({ state, className }: { state: FormState; className?: string }) {
  if (state.status !== "error" || !state.message) return null;

  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-3 rounded-md bg-danger-bg px-4 py-3 text-sm text-danger",
        className,
      )}
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>{state.message}</p>
    </div>
  );
}
