import {
  FilePenLine,
  History,
  LayoutDashboard,
  Pill,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export type NavSection = {
  label: string;
  items: NavItem[];
};

/**
 * Menu de l'espace clinique, d'après les maquettes (T009).
 * Le filtrage des entrées selon les permissions de l'utilisateur viendra avec can() (T012) :
 * par exemple, l'Administration ne verra pas « Rédaction ».
 */
export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Menu",
    items: [
      { label: "Tableau de bord", href: "/", icon: LayoutDashboard },
      { label: "Rédaction", href: "/redaction", icon: FilePenLine },
      { label: "Historique", href: "/historique", icon: History },
      { label: "Patients", href: "/patients", icon: Users },
      { label: "Catalogue", href: "/catalogue", icon: Pill },
    ],
  },
  {
    label: "Général",
    items: [
      { label: "Utilisateurs", href: "/utilisateurs", icon: UserCog },
      { label: "Journal d'audit", href: "/journal-audit", icon: ShieldCheck },
      { label: "Paramètres", href: "/parametres", icon: Settings },
    ],
  },
];

const NAV_ITEMS = NAV_SECTIONS.flatMap((section) => section.items);

export function isActiveHref(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Entrée du menu correspondant à l'adresse courante (sous-pages comprises). */
export function findNavItem(pathname: string) {
  return NAV_ITEMS.find((item) => isActiveHref(pathname, item.href));
}
