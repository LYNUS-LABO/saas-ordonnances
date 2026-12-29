import { Suspense } from "react";
import { AppLogo } from "@/components/layout/app-logo";
import { NavLinks } from "@/components/layout/nav-links";
import { PlanUsageCard, type PlanUsage } from "@/components/layout/plan-usage-card";
import { SidebarNav } from "@/components/layout/sidebar-nav";

/** Barre latérale fixe des grands écrans (ordinateur, tablette en paysage). */
export function AppSidebar({ usage }: { usage: PlanUsage }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col gap-6 border-r border-sidebar-border bg-sidebar p-4 lg:flex">
      <AppLogo className="self-start px-1 py-1" />
      <div className="-mx-1 flex-1 overflow-y-auto px-1">
        <Suspense fallback={<NavLinks pathname={null} />}>
          <SidebarNav />
        </Suspense>
      </div>
      <PlanUsageCard usage={usage} />
    </aside>
  );
}
