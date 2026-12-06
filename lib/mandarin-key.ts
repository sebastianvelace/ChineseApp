export function normalizeMandarinText(text: string): string {
  return text.trim().normalize("NFC");
}

export function mandarinCue(text: string, pronunciation: string): string {
  return `${text}\0${normalizeMandarinText(pronunciation)}`;
}

/** Stable compact asset key shared by the build script and synchronous playback lookup. */
export function mandarinKey(text: string): string {
  let first = 0x811c9dc5;
  let second = 0x9e3779b9;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    first = Math.imul(first ^ code, 0x01000193);
    second = Math.imul(second ^ code, 0x5bd1e995);
  }
  return (first >>> 0).toString(16).padStart(8, "0") + (second >>> 0).toString(16).padStart(8, "0");
}
