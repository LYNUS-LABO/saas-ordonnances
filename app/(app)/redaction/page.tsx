import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/layout/page-placeholder";

export const metadata: Metadata = { title: "Rédaction" };

export default function Page() {
  return <PagePlaceholder title="Rédaction" task="T062" />;
}
