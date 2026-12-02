export type DescribeRubric = {
  hanCount: number;
  usesWord: boolean;
  completeSentence: boolean;
};

const HAN_CHAR = /\p{Script=Han}/u;

/** Evaluate objective rubric checks for a learner-written Chinese sentence describing an image. */
export function evaluateDescribeSentence(draft: string, targetHanzi: string): DescribeRubric {
  const normalized = draft.replace(/\s+/g, "");
  const hanCount = [...normalized].filter((char) => HAN_CHAR.test(char)).length;
  const targetLen = [...targetHanzi].length;
  const usesWord = targetHanzi.length > 0 && normalized.includes(targetHanzi);
  const completeSentence = hanCount >= Math.max(4, targetLen + 2);
  return { hanCount, usesWord, completeSentence };
}

/** Whether both automatic rubric checks and learner meaning self-evaluation pass. */
export function rubricPassed(auto: DescribeRubric, selfCheck: boolean): boolean {
  return auto.usesWord && auto.completeSentence && selfCheck;
}
