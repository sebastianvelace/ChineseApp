import type { Metadata } from "next";
import { VoiceComparison } from "@/components/VoiceComparison";
import { mandarinClip } from "@/lib/mandarin-clips";
import samples from "@/lib/voice-comparison.json";

export const metadata: Metadata = {
  title: "Prueba de voces",
  robots: { index: false, follow: false },
};

export default function VoiceTestPage() {
  return <VoiceComparison samples={samples.map((sample) => ({ ...sample, kokoro: mandarinClip(sample.hanzi) }))} />;
}
