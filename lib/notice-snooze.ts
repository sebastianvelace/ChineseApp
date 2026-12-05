/** Notices the learner can hide for a while (a missing Chinese voice, for example), remembered per device. */
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function noticeHidden(hiddenAt: string | null, now: Date): boolean {
  const at = hiddenAt ? Date.parse(hiddenAt) : NaN;
  return Number.isFinite(at) && now.getTime() - at < WEEK_MS && at <= now.getTime();
}

const key = (id: string) => `hanlu-notice-${id}`;

export function readNoticeHidden(id: string, now = new Date()): boolean {
  try {
    return noticeHidden(localStorage.getItem(key(id)), now);
  } catch {
    return false;
  }
}

export function hideNotice(id: string, now = new Date()): void {
  try {
    localStorage.setItem(key(id), now.toISOString());
  } catch {
    // Private mode: the notice simply comes back next time.
  }
}
