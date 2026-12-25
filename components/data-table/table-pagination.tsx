import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPaginationRange, type Pagination } from "@/lib/pagination";

type SearchParams = Record<string, string | string[] | undefined>;

type TablePaginationProps = {
  pagination: Pagination;
  /** Chemin de la page, par exemple "/historique". */
  pathname: string;
  /** Paramètres actuels de l'adresse : les filtres sont conservés d'une page à l'autre. */
  searchParams?: SearchParams;
  pageParam?: string;
};

function hrefForPage(
  page: number,
  { pathname, searchParams = {}, pageParam = "page" }: TablePaginationProps,
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (key === pageParam || value === undefined) continue;
    for (const v of Array.isArray(value) ? value : [value]) params.append(key, v);
  }
  if (page > 1) params.set(pageParam, String(page));
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

/**
 * Pagination côté serveur : « 1–20 sur 42 » et liens vers les pages voisines.
 * Simples liens (aucun JavaScript), la page lit `?page=` avec parsePageParam().
 */
export function TablePagination(props: TablePaginationProps) {
  const { pagination } = props;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between gap-4 border-t px-4 py-3"
    >
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {formatPaginationRange(pagination)}
        {pagination.totalPages > 1 && (
          <span className="sr-only">
            , page {pagination.page} sur {pagination.totalPages}
          </span>
        )}
      </p>
      <div className="flex items-center gap-2">
        <PageLink
          href={pagination.hasPrevious ? hrefForPage(pagination.page - 1, props) : null}
          label="Page précédente"
        >
          <ChevronLeft aria-hidden />
        </PageLink>
        <PageLink
          href={pagination.hasNext ? hrefForPage(pagination.page + 1, props) : null}
          label="Page suivante"
        >
          <ChevronRight aria-hidden />
        </PageLink>
      </div>
    </nav>
  );
}

function PageLink({
  href,
  label,
  children,
}: {
  href: string | null;
  label: string;
  children: React.ReactNode;
}) {
  if (!href) {
    return (
      <Button variant="outline" size="icon" disabled aria-label={label}>
        {children}
      </Button>
    );
  }
  return (
    <Button variant="outline" size="icon" asChild>
      <Link href={href} aria-label={label} scroll={false}>
        {children}
      </Link>
    </Button>
  );
}
