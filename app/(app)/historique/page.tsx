import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/layout/page-placeholder";

export const metadata: Metadata = { title: "Historique des ordonnances" };

export default function Page() {
  return <PagePlaceholder title="Historique des ordonnances" task="T081" />;
}
