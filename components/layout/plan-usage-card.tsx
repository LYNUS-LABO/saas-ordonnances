import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";

type Quota = { used: number; max: number };

export type PlanUsage = {
  planName: string;
  today: Quota;
  month: Quota;
};

/** Usage de l'offre (F26) : ordonnances du jour et du mois par rapport aux limites. */
export function PlanUsageCard({ usage, className }: { usage: PlanUsage; className?: string }) {
  return (
    <section
      aria-label={`Usage de l'offre ${usage.planName}`}
      className={cn(
        "rounded-lg bg-linear-to-br from-brand-forest to-brand-pine p-4 text-white shadow-md",
        className,
      )}
    >
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold">Offre {usage.planName}</p>
        <Zap className="size-4 text-brand-emerald" aria-hidden />
      </div>
      <div className="flex flex-col gap-3">
        <QuotaBar label="Aujourd'hui" quota={usage.today} />
        <QuotaBar label="Ce mois" quota={usage.month} />
      </div>
    </section>
  );
}

function QuotaBar({ label, quota }: { label: string; quota: Quota }) {
  const percent = quota.max > 0 ? Math.min(100, Math.round((quota.used / quota.max) * 100)) : 0;
  // Ambre à partir de 80 % de la limite, rouge clair quand elle est atteinte.
  const barColor =
    percent >= 100 ? "bg-[#f97066]" : percent >= 80 ? "bg-[#fdb022]" : "bg-brand-emerald";

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-sm">
        <span>{label}</span>
        <span className="font-semibold tabular-nums">
          {quota.used}/{quota.max}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={`${label} : ${quota.used} ordonnances sur ${quota.max}`}
        aria-valuemin={0}
        aria-valuemax={quota.max}
        aria-valuenow={quota.used}
        className="h-1.5 overflow-hidden rounded-full bg-white/20"
      >
        <div className={cn("h-full rounded-full", barColor)} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
