export type ShellUser = {
  name: string;
  roleLabel: string;
};

function initials(name: string) {
  const words = name
    .replace(/^(Dr|Pr|M|Mme)\.?\s+/i, "")
    .split(/\s+/)
    .filter((word) => /\p{L}/u.test(word));
  return words
    .slice(0, 2)
    .map((word) => word.match(/\p{L}/u)?.[0] ?? "")
    .join("")
    .toUpperCase();
}

/** Utilisateur connecté, dans l'en-tête : initiales, nom et rôle (le nom est masqué sur téléphone). */
export function UserBadge({ user }: { user: ShellUser }) {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-forest text-sm font-semibold text-white"
      >
        {initials(user.name)}
      </span>
      <div className="hidden min-w-0 flex-col leading-tight sm:flex">
        <span className="truncate text-sm font-semibold">{user.name}</span>
        <span className="truncate text-sm text-muted-foreground">{user.roleLabel}</span>
      </div>
      <span className="sr-only sm:hidden">
        {user.name}, {user.roleLabel}
      </span>
    </div>
  );
}
