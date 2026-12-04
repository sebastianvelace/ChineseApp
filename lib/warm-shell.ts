import { allUnits } from "./content";
import { allGuides } from "./guides";
import { publishedHskLevels } from "./hsk-progress";

const PAGES = ["/app/learn", "/app/practice", "/app/practice/session", "/app/practice/characters", "/app/me", "/app/read", "/app/pinyin", "/app/grammar", "/app/situations", "/app/guides"];

export function shellPages(): string[] {
  return [...PAGES, ...allGuides().map((guide) => `/app/guides/${guide.id}`), ...publishedHskLevels.map((level) => `/app/progress/${level}`), ...allUnits().map((unit) => `/app/unit/${unit.id}`)];
}

/** Offline taps load the saved document instead of a client navigation that the cache skips. */
export function openOffline(event: { preventDefault: () => void; defaultPrevented?: boolean }, href: string): void {
  if (typeof navigator === "undefined" || navigator.onLine || event.defaultPrevented) return;
  event.preventDefault();
  window.location.assign(href);
}

export function assignIfOffline(href: string): boolean {
  if (typeof navigator === "undefined" || navigator.onLine) return false;
  window.location.assign(href);
  return true;
}

export function staticAssetUrls(html: string): string[] {
  return [...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)].map((match) => match[1].replaceAll("&amp;", "&"));
}

let warmedAssets = new Set<string>();

async function warmPage(path: string, assets: Set<string>): Promise<void> {
  try {
    const response = await fetch(path, { credentials: "same-origin", priority: "low" });
    if (!response.ok) return;
    const html = await response.text();
    await Promise.all(staticAssetUrls(html).map(async (url) => {
      if (assets.has(url)) return;
      assets.add(url);
      const response = await fetch(url, { priority: "low" }).catch(() => undefined);
      if (!response?.ok) assets.delete(url);
    }));
  } catch {
    // A failed warm leaves the page usable online.
  }
}

let warmedCatalog = false;

/**
 * The worker just took control (first visit): warm everything again so the
 * fetches go through it and get cached, without reloading the page under the learner.
 */
export async function rewarmAfterControl(current: string): Promise<void> {
  warmedCatalog = false;
  warmedAssets = new Set();
  await warmAppShell(current);
}

/** Cache the learning tabs, units, and the page on screen so they reopen offline. */
export async function warmAppShell(current: string): Promise<void> {
  const path = current.split("?")[0] || "/";
  const pages = warmedCatalog ? [path] : [...new Set([path, ...shellPages()])];
  warmedCatalog = true;
  const assets = warmedAssets;
  const batchSize = 4;
  for (let start = 0; start < pages.length && assets === warmedAssets; start += batchSize) {
    await Promise.all(pages.slice(start, start + batchSize).map((page) => warmPage(page, assets)));
  }
}
