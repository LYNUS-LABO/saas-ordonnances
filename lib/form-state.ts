/**
 * Résultat renvoyé par une Server Action de formulaire, lu avec useActionState.
 *
 * `fieldErrors` a la forme produite par Zod (`z.flattenError(erreur).fieldErrors`) :
 * un tableau de messages par nom de champ. Les messages sont en français et destinés à l'utilisateur.
 */
export type FormState = {
  status: "idle" | "success" | "error";
  /** Message global : affiché en toast (succès) ou en bandeau au-dessus du formulaire (erreur). */
  message?: string;
  fieldErrors?: Partial<Record<string, string[]>>;
  /**
   * Valeurs saisies, renvoyées en cas d'erreur : React vide le formulaire après l'action,
   * on les remet avec `defaultValue={state.values?.nom}` pour que l'utilisateur ne perde rien.
   */
  values?: Partial<Record<string, string>>;
};

export const initialFormState: FormState = { status: "idle" };

/** Premier message d'erreur d'un champ, s'il y en a un. */
export function fieldError(state: FormState, name: string): string | undefined {
  return state.fieldErrors?.[name]?.[0];
}
