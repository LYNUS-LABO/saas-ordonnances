import { Suspense } from "react";
import { AppLogo } from "@/components/layout/app-logo";
import { Breadcrumb, BreadcrumbTrail } from "@/components/layout/breadcrumb";
import { MobileNav } from "@/components/layout/mobile-nav";
import { PlanUsageCard, type PlanUsage } from "@/components/layout/plan-usage-card";
import { UserBadge, type ShellUser } from "@/components/layout/user-badge";

export function AppHeader({ user, usage }: { user: ShellUser; usage: PlanUsage }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b bg-card/95 px-4 backdrop-blur supports-backdrop-filter:bg-card/80 sm:px-6 lg:px-8">
      <MobileNav footer={<PlanUsageCard usage={usage} />} />
      <AppLogo className="lg:hidden" />
      <Suspense fallback={<BreadcrumbTrail />}>
        <Breadcrumb />
      </Suspense>
      <div className="ml-auto">
        <UserBadge user={user} />
      </div>
    </header>
  );
}
