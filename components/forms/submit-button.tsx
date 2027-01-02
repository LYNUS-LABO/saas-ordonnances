"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type SubmitButtonProps = React.ComponentProps<typeof Button> & {
  /** Texte affiché pendant l'envoi, par exemple « Enregistrement… ». */
  pendingLabel?: string;
};

/** Bouton d'envoi d'un <form> : désactivé avec un indicateur pendant l'exécution de l'action. */
export function SubmitButton({ children, pendingLabel, disabled, ...props }: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      disabled={pending || disabled}
      aria-busy={pending || undefined}
      {...props}
    >
      {pending && <Loader2 className="animate-spin" data-icon="inline-start" aria-hidden />}
      {pending && pendingLabel ? pendingLabel : children}
    </Button>
  );
}
