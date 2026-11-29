import everydayCurriculum from "./everyday-1/curriculum.json";
import everydayDialogues from "./everyday-1/dialogues.json";
import everydayReadings from "./everyday-1/readings.json";
import everydaySentences from "./everyday-1/sentences.json";
import hsk1Curriculum from "./hsk1/curriculum.json";
import hsk1Dialogues from "./hsk1/dialogues.json";
import hsk1Readings from "./hsk1/readings.json";
import hsk1Sentences from "./hsk1/sentences.json";

export const levels = [
  { curriculum: hsk1Curriculum, ...hsk1Dialogues, ...hsk1Readings, ...hsk1Sentences },
  { curriculum: everydayCurriculum, ...everydayDialogues, ...everydayReadings, ...everydaySentences },
];
