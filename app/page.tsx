import { Landing } from "@/components/Landing";
import { allUnits, trackById } from "@/lib/content";
import { allGrammarPoints } from "@/lib/grammar";
import { allReadings } from "@/lib/readings";

export default function Home() {
  return <Landing stats={{
    words: trackById("hsk")?.levels[0]?.wordCount ?? 0,
    lessons: allUnits().reduce((count, unit) => count + unit.lessons.length, 0),
    readings: allReadings().length,
    grammar: allGrammarPoints().filter((point) => point.level === 1 && point.taughtIn?.hsk).length,
  }} />;
}
