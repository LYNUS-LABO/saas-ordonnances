import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/layout/page-placeholder";

export const metadata: Metadata = { title: "Paramètres" };

export default function Page() {
  return <PagePlaceholder title="Paramètres" task="T043" />;
}
