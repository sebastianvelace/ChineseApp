import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Términos · Hanlu", description: "Términos de uso de Hanlu." };

export default function TermsPage() {
  return <LegalPage kind="terms" />;
}
