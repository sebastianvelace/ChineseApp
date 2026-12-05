/** Painted landscapes for the three HSK levels and the Everyday path. */
export const LANDSCAPES = {
  1: { title: "scroll.village", image: "/art/hsk1-village.webp" },
  2: { title: "scroll.wall", image: "/art/hsk2-wall.webp" },
  3: { title: "scroll.city", image: "/art/hsk3-city.webp" },
  everyday: { title: "track.everyday", image: "/art/everyday-market.webp" },
} as const;

export type LandscapeLevel = keyof typeof LANDSCAPES;

/** Pick the same scene on Learn and on each unit in that path. */
export function landscapeLevel(levelId: string): LandscapeLevel {
  if (levelId.startsWith("hsk3")) return 3;
  if (levelId.startsWith("everyday-")) return "everyday";
  if (levelId.startsWith("hsk2")) return 2;
  return 1;
}
