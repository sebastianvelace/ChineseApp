/** One painted landscape per HSK level: the village, the wall, the city. */
export const LANDSCAPES = {
  1: { title: "scroll.village", image: "/art/hsk1-village.webp" },
  2: { title: "scroll.wall", image: "/art/hsk2-wall.webp" },
  3: { title: "scroll.city", image: "/art/hsk3-city.webp" },
} as const;

export type LandscapeLevel = keyof typeof LANDSCAPES;

/** HSK 2 and 3 units get their own scene; HSK 1 and the Everyday path share the village. */
export function landscapeLevel(levelId: string): LandscapeLevel {
  if (levelId.startsWith("hsk3")) return 3;
  if (levelId.startsWith("hsk2")) return 2;
  return 1;
}
