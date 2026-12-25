import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/empty-state";
import { TableCell, TableRow } from "@/components/ui/table";

/**
 * Carte qui accueille un tableau, comme dans les maquettes :
 * barre d'outils (recherche, filtres) en haut, pagination en bas.
 */
export function TableCard({
  toolbar,
  footer,
  children,
  className,
  ...props
}: React.ComponentProps<"section"> & { toolbar?: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <section
      className={cn("overflow-hidden rounded-lg border bg-card shadow-sm", className)}
      {...props}
    >
      {toolbar && <div className="flex flex-wrap items-center gap-3 border-b p-4">{toolbar}</div>}
      {children}
      {footer}
    </section>
  );
}

/** Ligne qui occupe toute la largeur du tableau quand il n'y a aucun résultat. */
export function TableEmptyRow({
  colSpan,
  ...emptyState
}: React.ComponentProps<typeof EmptyState> & { colSpan: number }) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={colSpan} className="h-auto p-0 whitespace-normal">
        <EmptyState {...emptyState} className={cn("rounded-none border-0", emptyState.className)} />
      </TableCell>
    </TableRow>
  );
}
