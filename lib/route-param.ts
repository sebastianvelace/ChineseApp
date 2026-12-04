/**
 * Route params arrive percent-encoded, so an id with hanzi (w-老师-lao3shi1) reads as w-%E8%80%81….
 * Decode it, and keep the raw value when it is not valid encoding (a stray "%").
 */
export function decodeRouteParam(value: string | undefined): string {
  if (!value) return "";
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
