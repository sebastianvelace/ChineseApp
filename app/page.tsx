import { Landing } from "@/components/Landing";
import { allUnits, trackById } from "@/lib/content";
import { allGrammarPoints } from "@/lib/grammar";
import { allReadings } from "@/lib/readings";

export default function Home() {
  return <Landing stats={{
    words: trackById("hsk")?.levels.reduce((count, level) => count + (level.wordCount ?? 0), 0) ?? 0,
    lessons: allUnits().reduce((count, unit) => count + unit.lessons.length, 0),
    readings: allReadings().length,
    grammar: allGrammarPoints().filter((point) => point.taughtIn?.hsk).length,
  }} />;
}
