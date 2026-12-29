import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/layout/page-placeholder";

export const metadata: Metadata = { title: "Patients" };

export default function Page() {
  return <PagePlaceholder title="Patients" task="T051" />;
}
