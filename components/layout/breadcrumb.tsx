"use client";

import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { APP_NAME } from "@/lib/app-config";
import { findNavItem } from "@/components/layout/navigation";

/** Fil d'Ariane de l'en-tête : « Ordo+ › Patients ». À placer dans un <Suspense>. */
export function Breadcrumb() {
  const pathname = usePathname();
  const current = findNavItem(pathname);
  return <BreadcrumbTrail current={current?.label} />;
}

export function BreadcrumbTrail({ current }: { current?: string }) {
  return (
    <nav aria-label="Fil d'Ariane" className="hidden min-w-0 sm:block">
      <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
        {/* Sous lg, le logo est déjà dans l'en-tête : on n'affiche que la page courante. */}
        <li className="hidden lg:block">{APP_NAME}</li>
        {current && (
          <>
            <li aria-hidden className="hidden lg:block">
              <ChevronRight className="size-4" />
            </li>
            <li
              aria-current="page"
              className="truncate border-l pl-3 font-medium text-foreground lg:border-0 lg:pl-0"
            >
              {current}
            </li>
          </>
        )}
      </ol>
    </nav>
  );
}
