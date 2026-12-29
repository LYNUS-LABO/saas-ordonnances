import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import type { PlanUsage } from "@/components/layout/plan-usage-card";
import type { ShellUser } from "@/components/layout/user-badge";

// Données fictives, en attendant la session (T020) et le suivi des limites de l'offre (T065).
const DEMO_USER: ShellUser = { name: "Dr A. Houngbédji", roleLabel: "Médecin-chef" };
const DEMO_USAGE: PlanUsage = {
  planName: "Gratuit",
  today: { used: 4, max: 5 },
  month: { used: 42, max: 100 },
};

/** Mise en page de l'espace clinique : barre latérale, en-tête et zone de contenu. */
export default function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-dvh">
      <a
        href="#contenu"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Aller au contenu
      </a>
      <AppSidebar usage={DEMO_USAGE} />
      <div className="flex min-h-dvh flex-col lg:pl-64">
        <AppHeader user={DEMO_USER} usage={DEMO_USAGE} />
        <main
          id="contenu"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
