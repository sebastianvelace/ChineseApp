import hsk25Curriculum from "./hsk1-2025/curriculum.json";
import hsk25Dialogues from "./hsk1-2025/dialogues.json";
import hsk25Readings from "./hsk1-2025/readings.json";
import hsk25Sentences from "./hsk1-2025/sentences.json";
import hsk2Curriculum from "./hsk2-2025/curriculum.json";
import hsk2Dialogues from "./hsk2-2025/dialogues.json";
import hsk2Readings from "./hsk2-2025/readings.json";
import hsk2Sentences from "./hsk2-2025/sentences.json";
import hsk3Curriculum from "./hsk3-2025/curriculum.json";
import hsk3Dialogues from "./hsk3-2025/dialogues.json";
import hsk3Readings from "./hsk3-2025/readings.json";
import hsk3Sentences from "./hsk3-2025/sentences.json";
import ever25Curriculum from "./everyday-2025/curriculum.json";
import ever25Dialogues from "./everyday-2025/dialogues.json";
import ever25Readings from "./everyday-2025/readings.json";
import ever25Sentences from "./everyday-2025/sentences.json";
import situationsCurriculum from "./everyday-situations-2025/curriculum.json";
import situationsDialogues from "./everyday-situations-2025/dialogues.json";
import situationsReadings from "./everyday-situations-2025/readings.json";
import situationsSentences from "./everyday-situations-2025/sentences.json";
import everydayCurriculum from "./everyday-1/curriculum.json";
import everydayDialogues from "./everyday-1/dialogues.json";
import everydayReadings from "./everyday-1/readings.json";
import everydaySentences from "./everyday-1/sentences.json";
import hsk1Curriculum from "./hsk1/curriculum.json";
import hsk1Dialogues from "./hsk1/dialogues.json";
import hsk1Readings from "./hsk1/readings.json";
import hsk1Sentences from "./hsk1/sentences.json";

export const levels = [
  { curriculum: hsk25Curriculum, ...hsk25Dialogues, ...hsk25Readings, ...hsk25Sentences },
  { curriculum: hsk2Curriculum, ...hsk2Dialogues, ...hsk2Readings, ...hsk2Sentences },
  { curriculum: hsk3Curriculum, ...hsk3Dialogues, ...hsk3Readings, ...hsk3Sentences },
  { curriculum: ever25Curriculum, ...ever25Dialogues, ...ever25Readings, ...ever25Sentences },
  { curriculum: situationsCurriculum, ...situationsDialogues, ...situationsReadings, ...situationsSentences },
  { curriculum: hsk1Curriculum, ...hsk1Dialogues, ...hsk1Readings, ...hsk1Sentences },
  { curriculum: everydayCurriculum, ...everydayDialogues, ...everydayReadings, ...everydaySentences },
];
