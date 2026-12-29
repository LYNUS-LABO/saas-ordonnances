"use client";

import { Suspense, useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { AppLogo } from "@/components/layout/app-logo";
import { NavLinks } from "@/components/layout/nav-links";
import { SidebarNav } from "@/components/layout/sidebar-nav";

/**
 * Menu des écrans étroits (téléphone, tablette en portrait) : tiroir ouvert depuis la gauche.
 * `footer` : contenu rendu par le serveur en bas du tiroir (par exemple l'usage de l'offre).
 */
export function MobileNav({ footer }: { footer?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Ouvrir le menu">
          <Menu className="size-6" aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 gap-6 overflow-y-auto bg-sidebar p-4">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <AppLogo className="self-start px-1 py-1" />
        <Suspense fallback={<NavLinks pathname={null} onNavigate={close} />}>
          <SidebarNav onNavigate={close} />
        </Suspense>
        {footer && <div className="mt-auto">{footer}</div>}
      </SheetContent>
    </Sheet>
  );
}
