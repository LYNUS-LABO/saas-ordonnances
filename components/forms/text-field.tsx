import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type FieldChrome = {
  name: string;
  label: string;
  /** Aide affichée sous le champ. */
  description?: string;
  /** Message d'erreur (par exemple `fieldError(state, "nom")`). */
  error?: string;
};

/** Identifiants et attributs ARIA reliant le libellé, l'aide et l'erreur au champ. */
function getFieldIds({ id, name, description, error }: FieldChrome & { id?: string }) {
  const inputId = id ?? `champ-${name}`;
  const descriptionId = description ? `${inputId}-aide` : undefined;
  const errorId = error ? `${inputId}-erreur` : undefined;
  return {
    inputId,
    descriptionId,
    errorId,
    controlProps: {
      id: inputId,
      name,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": [descriptionId, errorId].filter(Boolean).join(" ") || undefined,
    },
  };
}

function FieldFrame({
  label,
  description,
  error,
  required,
  ids,
  children,
}: Omit<FieldChrome, "name"> & {
  required?: boolean;
  ids: ReturnType<typeof getFieldIds>;
  children: React.ReactNode;
}) {
  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={ids.inputId}>
        {label}
        {required && (
          <span aria-hidden className="text-danger">
            *
          </span>
        )}
      </FieldLabel>
      {children}
      {description && <FieldDescription id={ids.descriptionId}>{description}</FieldDescription>}
      {error && <FieldError id={ids.errorId}>{error}</FieldError>}
    </Field>
  );
}

type TextFieldProps = FieldChrome & Omit<React.ComponentProps<typeof Input>, "name">;

/** Champ texte complet : libellé, saisie, aide et message d'erreur reliés pour l'accessibilité. */
export function TextField({ name, label, description, error, id, ...inputProps }: TextFieldProps) {
  const ids = getFieldIds({ id, name, label, description, error });
  return (
    <FieldFrame
      label={label}
      description={description}
      error={error}
      required={inputProps.required}
      ids={ids}
    >
      <Input {...inputProps} {...ids.controlProps} />
    </FieldFrame>
  );
}

type TextareaFieldProps = FieldChrome & Omit<React.ComponentProps<typeof Textarea>, "name">;

/** Zone de texte complète (notes, motif…), sur le même modèle que TextField. */
export function TextareaField({
  name,
  label,
  description,
  error,
  id,
  ...textareaProps
}: TextareaFieldProps) {
  const ids = getFieldIds({ id, name, label, description, error });
  return (
    <FieldFrame
      label={label}
      description={description}
      error={error}
      required={textareaProps.required}
      ids={ids}
    >
      <Textarea {...textareaProps} {...ids.controlProps} />
    </FieldFrame>
  );
}
