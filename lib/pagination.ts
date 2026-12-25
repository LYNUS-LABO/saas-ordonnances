/** 20 résultats par page, comme dans l'application actuelle (A8). */
export const DEFAULT_PAGE_SIZE = 20;

export type Pagination = {
  /** Page courante, ramenée entre 1 et totalPages. */
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  /** Rang du premier et du dernier élément affichés (à partir de 1), 0 si la liste est vide. */
  from: number;
  to: number;
  /** Nombre d'éléments à sauter dans la requête (par exemple `skip` de Prisma). */
  skip: number;
  hasPrevious: boolean;
  hasNext: boolean;
};

/** Lit le paramètre `?page=` de l'adresse : toute valeur invalide donne la page 1. */
export function parsePageParam(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const page = Number(raw);
  return Number.isSafeInteger(page) && page >= 1 ? page : 1;
}

export function getPagination({
  page,
  total,
  pageSize = DEFAULT_PAGE_SIZE,
}: {
  page: number;
  total: number;
  pageSize?: number;
}): Pagination {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, Math.floor(page)), totalPages);
  const skip = (current - 1) * pageSize;
  return {
    page: current,
    pageSize,
    total,
    totalPages,
    from: total === 0 ? 0 : skip + 1,
    to: Math.min(skip + pageSize, total),
    skip,
    hasPrevious: current > 1,
    hasNext: current < totalPages,
  };
}

const nombre = new Intl.NumberFormat("fr-FR");

/** « 1–20 sur 42 », ou « Aucun résultat ». */
export function formatPaginationRange({ from, to, total }: Pagination): string {
  if (total === 0) return "Aucun résultat";
  return `${nombre.format(from)}–${nombre.format(to)} sur ${nombre.format(total)}`;
}
