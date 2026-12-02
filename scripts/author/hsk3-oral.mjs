/**
 * Builds content/exams/hsk3-oral.json (HSK 3 speaking mock: 8 repeat + 5 describe + 2 respond = 15 items).
 * Run: node --import tsx scripts/author/hsk3-oral.mjs
 */
import { writeFileSync } from "node:fs";
import { createHsk3Context } from "./hsk3-exam-helpers.mjs";

const { errors, buildText, collectWordIds, checkCopy, checkGrammarIds } = createHsk3Context();

const SPEC = {
  id: "hsk3-oral-01",
  hskLevel: 3,
  title: { en: "HSK 3 Speaking Mock", es: "Simulacro oral de HSK 3" },
  estimatedMinutes: 15,
  repeat: [
    { transcript: "我在图书馆借了一本关于历史的书。", difficulty: 1, grammarIds: ["g25-3-2.6.1-1"] },
    { transcript: "如果明天天气好，我们就一块儿去爬山。", difficulty: 2, grammarIds: ["g25-3-6.3.6-1", "g25-3-2.5.2-1"] },
    { transcript: "他把大箱子放进出租车里面了。", difficulty: 2, grammarIds: ["g25-3-6.2.1-1"] },
    { transcript: "这个数学难题太难了，我听不懂。", difficulty: 2, grammarIds: [] },
    { transcript: "爷爷每天早上都会在公园里锻炼半个小时。", difficulty: 1, grammarIds: [] },
    { transcript: "我的电脑刚刚换好了，现在很好用。", difficulty: 2, grammarIds: ["g25-3-2.5.3-1"] },
    { transcript: "秋天天气越来越凉快，我们去公园看树吧。", difficulty: 2, grammarIds: ["g25-3-3.2.2-4"] },
    { transcript: "除了汉语以外，她还会说一种外语。", difficulty: 3, grammarIds: ["g25-3-4-1"] },
  ],
  describe: [
    {
      picture: "📚🤫🏫",
      sceneHint: { en: "Students studying quietly inside a library", es: "Estudiantes repasando en silencio dentro de una biblioteca" },
      keywords: ["图书馆", "安静", "复习"],
      model: "同学们正在图书馆里安静地复习课文，准备明天的考试。",
      difficulty: 2,
      grammarIds: [],
    },
    {
      picture: "🧳🛫🕒",
      sceneHint: { en: "A traveller checking tickets and luggage before a flight", es: "Un viajero revisando los boletos y el equipaje antes del vuelo" },
      keywords: ["机场", "行李", "起飞"],
      model: "他带着行李来到机场检票，准备坐上午十点起飞的飞机。",
      difficulty: 2,
      grammarIds: [],
    },
    {
      picture: "🌧️☂️🚲",
      sceneHint: { en: "Walking home with an umbrella on a rainy afternoon", es: "Alguien caminando con paraguas en una tarde de lluvia" },
      keywords: ["下雨", "伞", "回家"],
      model: "下午突然下起了大雨，她拿着一把伞慢慢走回家。",
      difficulty: 2,
      grammarIds: ["g25-3-5.3.2-1"],
    },
    {
      picture: "🍜🥢🥤",
      sceneHint: { en: "Two friends ordering noodles and cold drinks at a restaurant", es: "Dos amigos pidiendo fideos y bebidas en un restaurante" },
      keywords: ["饭馆", "碗", "饮料"],
      model: "两个朋友在饭馆里点了两碗热面条和一杯冰饮料。",
      difficulty: 1,
      grammarIds: ["g25-3-2.4.1-2"],
    },
    {
      picture: "🐕🌳🏃",
      sceneHint: { en: "Running with a pet dog beside trees in a park", es: "Corriendo con un perro junto a los árboles en un parque" },
      keywords: ["小狗", "树", "跑步"],
      model: "公园里有很多高大的树，他每天早上带着小狗在树旁边跑步。",
      difficulty: 2,
      grammarIds: [],
    },
  ],
  respond: [
    {
      question: "你平时周末喜欢做什么运动或者休息？为什么？",
      model: "我平时周末喜欢跟朋友一块儿去公园跑步或者在图书馆看书。这样不但可以休息，而且对身体健康很有帮助。",
      difficulty: 2,
      grammarIds: ["g25-3-6.3.4-1", "g25-3-2.5.2-1"],
    },
    {
      question: "你觉得学习汉语最好的方法是什么？请说一说。",
      model: "对我来说，学好汉语最重要的是每天听对话、多练习说话，而且用新词写句子。只要坚持下去，汉语水平就会越来越高。",
      difficulty: 3,
      grammarIds: ["g25-3-4-3", "g25-3-6.3.7-2", "g25-3-3.2.2-4"],
    },
  ],
};

checkCopy(SPEC.title, `${SPEC.id}.title`);

const repeatItems = SPEC.repeat.map((row, idx) => {
  const where = `${SPEC.id}.repeat[${idx}]`;
  checkGrammarIds(row.grammarIds, where);
  const transcript = buildText(row.transcript, `${where}.transcript`);
  return {
    id: `${SPEC.id}-r${idx + 1}`,
    part: "repeat",
    recordSeconds: 10,
    transcript,
    difficulty: row.difficulty,
    grammarIds: row.grammarIds,
    wordIds: collectWordIds(transcript),
    review: "pending",
  };
});

const describeItems = SPEC.describe.map((row, idx) => {
  const where = `${SPEC.id}.describe[${idx}]`;
  checkGrammarIds(row.grammarIds, where);
  checkCopy(row.sceneHint, `${where}.sceneHint`);
  const model = buildText(row.model, `${where}.model`);
  return {
    id: `${SPEC.id}-d${idx + 1}`,
    part: "describe",
    recordSeconds: 15,
    picture: row.picture,
    sceneHint: row.sceneHint,
    keywords: row.keywords,
    model,
    difficulty: row.difficulty,
    grammarIds: row.grammarIds,
    wordIds: collectWordIds(model),
    review: "pending",
  };
});

const respondItems = SPEC.respond.map((row, idx) => {
  const where = `${SPEC.id}.respond[${idx}]`;
  checkGrammarIds(row.grammarIds, where);
  const question = buildText(row.question, `${where}.question`);
  const model = buildText(row.model, `${where}.model`);
  return {
    id: `${SPEC.id}-q${idx + 1}`,
    part: "respond",
    prepSeconds: 180,
    recordSeconds: 90,
    question,
    model,
    difficulty: row.difficulty,
    grammarIds: row.grammarIds,
    wordIds: collectWordIds(question, model),
    review: "pending",
  };
});

const oral = {
  id: SPEC.id,
  hskLevel: SPEC.hskLevel,
  title: SPEC.title,
  estimatedMinutes: SPEC.estimatedMinutes,
  items: [...repeatItems, ...describeItems, ...respondItems],
};

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

writeFileSync("content/exams/hsk3-oral.json", `${JSON.stringify({ exams: [oral] }, null, 2)}\n`);
console.log(`Built ${oral.id} (${oral.items.length} items: ${repeatItems.length} repeat / ${describeItems.length} describe / ${respondItems.length} respond).`);
