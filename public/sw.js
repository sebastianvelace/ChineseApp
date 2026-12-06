const CACHE = "hanlu-v21";
const AUDIO_CACHE = "hanlu-audio-v1";
const MANDARIN_AUDIO = "/audio/mandarin/";
const STARTER_AUDIO = "/audio/mandarin/starter-v2/";

const CORE = ["/offline.html", "/offline-lesson.html", "/icons/icon-192.png", "/icons/icon-512.png", "/strokes/index.json", "/art/hsk1-village.webp", "/art/everyday-market.webp"];

// Install caches only the core shell. Waiting on hundreds of stroke files here kept a first
// visit on a slow connection from ever activating, so the app was not ready offline.
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cacheBestEffort(cache, CORE);
      await self.skipWaiting();
    })(),
  );
});

// The page asks for the stroke files once the worker is active; they download in the background.
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "warm-strokes") event.waitUntil(warmStrokes());
  if (event.data && event.data.type === "warm-starter-audio") event.waitUntil(warmStarterAudio());
});

async function warmStarterAudio() {
  try {
    const cache = await caches.open(AUDIO_CACHE);
    const response = await cacheFirst(new Request(new URL(`${STARTER_AUDIO}index.json`, self.location.origin)), AUDIO_CACHE);
    if (!response.ok) return;
    const files = Object.values(await response.json()).filter((file) => typeof file === "string" && /^[a-z0-9-]+\.mp3$/.test(file));
    const urls = [...new Set(files)].map((file) => `${STARTER_AUDIO}${file}`);
    const missing = (await Promise.all(urls.map(async (url) => (await cache.match(url)) ? null : url))).filter(Boolean);
    for (let start = 0; start < missing.length; start += 4) {
      await cacheBestEffort(cache, missing.slice(start, start + 4));
    }
  } catch {
    // Individual clips can still be fetched and cached on demand.
  }
}

async function warmStrokes() {
  const cache = await caches.open(CACHE);
  let strokes = [];
  try {
    const response = await fetch("/strokes/index.json");
    if (response.ok) {
      const index = await response.clone().json();
      strokes = Array.isArray(index) ? index.map((char) => `/strokes/${encodeURIComponent(char)}.json`) : [];
      await cache.put("/strokes/index.json", response);
    }
  } catch {
    // Offline or no index: each stroke file is still cached the first time it is drawn.
  }
  const missing = [];
  for (const url of strokes) if (!(await cache.match(url))) missing.push(url);
  await cacheBestEffort(cache, missing);
}

async function cacheBestEffort(cache, urls) {
  await Promise.all(urls.map((url) => cache.add(url).catch(() => undefined)));
}

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE && key !== AUDIO_CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if ((url.pathname.startsWith(MANDARIN_AUDIO) || url.pathname.startsWith("/audio/voice-test/")) && url.pathname.endsWith(".mp3")) {
    event.respondWith(mandarinAudioResponse(request));
    return;
  }

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/strokes/") || url.pathname.startsWith("/icons/") || url.pathname.startsWith("/art/")) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (request.headers.get("rsc") === "1" || request.headers.get("next-router-prefetch") === "1" || request.headers.get("next-router-segment-prefetch") === "1") {
    return;
  }

  event.respondWith(networkFirstDocument(request));
});

function documentKey(url) {
  const clean = new URL(url);
  clean.searchParams.delete("_rsc");
  clean.hash = "";
  return new Request(clean.toString());
}

async function cacheFirst(request, cacheName = CACHE) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone()).catch(() => undefined);
  return response;
}

/** Cache the whole MP3 so media players can seek or request byte ranges offline. */
async function mandarinAudioResponse(request) {
  const range = request.headers.get("range");
  const response = await cacheFirst(range ? new Request(request.url) : request, AUDIO_CACHE);
  if (!range || !response.ok) return response;

  const bytes = await response.arrayBuffer();
  const total = bytes.byteLength;
  const parts = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (parts && (parts[1] || parts[2])) {
    const start = parts[1] ? Number(parts[1]) : Math.max(0, total - Number(parts[2]));
    const end = parts[1] && parts[2] ? Math.min(total - 1, Number(parts[2])) : total - 1;
    if (start <= end && start < total) {
      return new Response(bytes.slice(start, end + 1), {
        status: 206,
        headers: {
          "Accept-Ranges": "bytes",
          "Content-Type": response.headers.get("Content-Type") || "audio/mpeg",
          "Content-Range": `bytes ${start}-${end}/${total}`,
          "Content-Length": String(end - start + 1),
        },
      });
    }
  }
  return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
}

async function networkFirstDocument(request) {
  const cache = await caches.open(CACHE);
  const key = documentKey(request.url);
  try {
    const response = await fetch(key);
    const type = response.headers.get("content-type") ?? "";
    if (response.ok && !type.includes("text/x-component")) await cache.put(key, response.clone());
    return response;
  } catch {
    const cached = await cache.match(key);
    if (cached) return cached;
    const path = new URL(request.url).pathname;
    if (path.startsWith("/app/lesson/") || path.startsWith("/app/talk/")) {
      return (await cache.match("/offline-lesson.html")) || (await cache.match("/offline.html"));
    }
    return (await cache.match("/offline.html"));
  }
}
