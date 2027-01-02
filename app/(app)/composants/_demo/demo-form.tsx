"use client";

import { useActionState } from "react";
import { FieldGroup } from "@/components/ui/field";
import { FormAlert } from "@/components/forms/form-alert";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField, TextareaField } from "@/components/forms/text-field";
import { useActionToast } from "@/components/forms/use-action-toast";
import { fieldError, initialFormState } from "@/lib/form-state";
import { enregistrerPatientDemo } from "./actions";

export function DemoForm() {
  const [state, formAction] = useActionState(enregistrerPatientDemo, initialFormState);
  useActionToast(state);

  return (
    <form action={formAction} noValidate className="flex max-w-xl flex-col gap-5">
      <FormAlert state={state} />
      <FieldGroup>
        <TextField
          name="nom"
          label="Nom du patient"
          required
          autoComplete="off"
          defaultValue={state.values?.nom}
          error={fieldError(state, "nom")}
        />
        <TextField
          name="telephone"
          label="Téléphone"
          type="tel"
          inputMode="tel"
          description="Facultatif. Exemple : +229 01 97 00 00 00."
          defaultValue={state.values?.telephone}
          error={fieldError(state, "telephone")}
        />
        <TextareaField
          name="notes"
          label="Notes"
          description="Exemple de zone de texte."
          defaultValue={state.values?.notes}
        />
      </FieldGroup>
      <div>
        <SubmitButton pendingLabel="Enregistrement…">Enregistrer</SubmitButton>
      </div>
    </form>
  );
}
