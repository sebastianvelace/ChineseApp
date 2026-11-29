/**
 * Theme check. Every taught word carries a theme tag; each unit declares the themes it allows
 * ("general" covers grammar and function words that belong anywhere). A lesson with more than one
 * word outside its unit's themes is reported as a warning, and with more than two as an error.
 */
export const OFF_THEME_WARN = 1;
export const OFF_THEME_FAIL = 2;

/** `{ errors, warnings }` for every active unit of every track. */
export function themeReport(model) {
  const byId = new Map(model.words.map((word) => [word.id, word]));
  const errors = [];
  const warnings = [];
  for (const track of model.curriculum.tracks) {
    if (track.id.endsWith("-archive")) continue;
    for (const level of track.levels) {
      for (const unit of level.units) {
        const allowed = new Set(unit.themes ?? []);
        if (!allowed.size) errors.push(`${unit.id} declares no themes`);
        for (const lesson of unit.lessons) {
          const off = [];
          for (const id of [...lesson.targetWordIds, ...lesson.supportTargetIds]) {
            const word = byId.get(id);
            if (!word?.theme) errors.push(`${lesson.id} teaches ${word?.hanzi ?? id} with no theme tag`);
            else if (!allowed.has(word.theme)) off.push(`${word.hanzi} (${word.theme})`);
          }
          const message = `${lesson.id} has ${off.length} words outside the themes of ${unit.id}: ${off.join(", ")}`;
          if (off.length > OFF_THEME_FAIL) errors.push(message);
          else if (off.length > OFF_THEME_WARN) warnings.push(message);
        }
      }
    }
  }
  return { errors, warnings };
}
