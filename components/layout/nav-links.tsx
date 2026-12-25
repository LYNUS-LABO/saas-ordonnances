import Link from "next/link";
import { cn } from "@/lib/utils";
import { NAV_SECTIONS, isActiveHref } from "@/components/layout/navigation";

type NavLinksProps = {
  /** Adresse courante ; null tant qu'elle n'est pas connue (aucun lien mis en avant). */
  pathname: string | null;
  onNavigate?: () => void;
};

/** Liste des liens du menu, sans état : utilisée par la barre latérale et par le menu mobile. */
export function NavLinks({ pathname, onNavigate }: NavLinksProps) {
  return (
    <nav aria-label="Menu principal" className="flex flex-col gap-6">
      {NAV_SECTIONS.map((section) => (
        <div key={section.label} className="flex flex-col gap-1">
          <p className="px-3 text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase">
            {section.label}
          </p>
          <ul className="flex flex-col gap-0.5">
            {section.items.map((item) => {
              const active = pathname !== null && isActiveHref(pathname, item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-11 items-center gap-3 rounded-md px-3 text-base font-medium transition-colors lg:h-10 lg:text-sm pointer-coarse:h-12",
                      "focus-visible:ring-3 focus-visible:ring-sidebar-ring/50 focus-visible:outline-none",
                      active
                        ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    )}
                  >
                    <Icon className="size-5 shrink-0" strokeWidth={2} aria-hidden />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
