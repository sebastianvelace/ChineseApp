/** Words too common to stand for a text on their own: pronouns, particles, measure words and "to be / to have". */
const PLAIN = new Set("我你您他她它们的了吗呢吧是不也都很在有个这那一和就要会去来说上下");

const HANZI = /\p{Script=Han}/u;

/**
 * The character a text is marked with: its first hanzi that carries meaning, or its first hanzi
 * when every one is plain. Empty when the text has no hanzi at all.
 */
export function sealCharacter(text: string): string {
  const chars = [...text].filter((char) => HANZI.test(char));
  return chars.find((char) => !PLAIN.has(char)) ?? chars[0] ?? "";
}
