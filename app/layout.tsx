import type { Metadata } from "next";
import { Montserrat, Poppins } from "next/font/google";
import { APP_NAME, APP_TAGLINE } from "@/lib/app-config";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

// Charte Ordo+ : Poppins (400 à 600) pour l'interface, Montserrat (600 à 800) pour les titres.
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: APP_NAME,
    template: `%s · ${APP_NAME}`,
  },
  description: `${APP_TAGLINE} : rédaction, impression et vérification par QR code.`,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${poppins.variable} ${montserrat.variable} h-full`}>
      <body className="min-h-full">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
