import type { Metadata } from "next";
import { Landing } from "@/components/Landing";
import { allUnits, trackById } from "@/lib/content";
import { allGrammarPoints } from "@/lib/grammar";
import { loadCourseText } from "@/lib/course-text";
import { allReadings, getReading } from "@/lib/readings";

const title = "Aprende chino mandarín en español con Hanlu";
const description = "Estudia chino mandarín gratis con lecciones del HSK 1 al HSK 3, lecturas con pinyin, escritura a mano y repaso espaciado. Empieza sin cuenta.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Hanlu", locale: "es_419", url: "/", title, description },
};

export default async function Home() {
  await loadCourseText();
  const reading = getReading("read25-01");
  const sample = reading ? { title: reading.title, sentences: reading.sentences.slice(0, 2) } : undefined;
  return <Landing sample={sample} stats={{
    words: trackById("hsk")?.levels.reduce((count, level) => count + (level.wordCount ?? 0), 0) ?? 0,
    lessons: allUnits().reduce((count, unit) => count + unit.lessons.length, 0),
    readings: allReadings().length,
    grammar: allGrammarPoints().filter((point) => point.taughtIn?.hsk).length,
  }} />;
}
