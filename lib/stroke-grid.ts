/** Room kept for the prompt and the buttons around the pad. */
const PAD_CHROME_PX = 170;

/**
 * Stroke pad side in px, rounded to 20 so small layout jitters do not rebuild the pad.
 * A phone in landscape is wide but short, so the viewport height caps it too:
 * the whole pad must stay on screen while the learner writes.
 */
export function gridSize(width: number, viewportHeight: number): number {
  const side = Math.min(300, width, viewportHeight - PAD_CHROME_PX);
  return Math.max(160, Math.floor(side / 20) * 20);
}
