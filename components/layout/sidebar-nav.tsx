"use client";

import { usePathname } from "next/navigation";
import { NavLinks } from "@/components/layout/nav-links";

/** Menu avec le lien de la page courante mis en avant. À placer dans un <Suspense>. */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return <NavLinks pathname={pathname} onNavigate={onNavigate} />;
}
