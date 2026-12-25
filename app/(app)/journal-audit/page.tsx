import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/layout/page-placeholder";

export const metadata: Metadata = { title: "Journal d'audit" };

export default function Page() {
  return <PagePlaceholder title="Journal d'audit" task="T049" />;
}
