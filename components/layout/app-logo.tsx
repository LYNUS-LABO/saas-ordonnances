import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/app-config";
import symbole from "@/public/brand/ordo-symbole.png";

/**
 * Symbole Ordo+ suivi du nom en Montserrat.
 * Le nom est du texte (et non une image) pour suivre les thèmes clair et sombre ;
 * le symbole, lui, ne se recolore jamais (charte).
 */
export function AppLogo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2 rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        className,
      )}
    >
      <Image src={symbole} alt="" width={28} height={28} priority />
      <span className="font-heading text-xl font-extrabold tracking-tight">
        {APP_NAME.replace(/\+$/, "")}
        {APP_NAME.endsWith("+") && <span className="text-brand-emerald">+</span>}
      </span>
      <span className="sr-only">, accueil</span>
    </Link>
  );
}
