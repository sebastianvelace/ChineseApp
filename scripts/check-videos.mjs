// Checks every curated grammar video still exists, using YouTube's public oEmbed endpoint.
// `node scripts/check-videos.mjs --update` also refreshes the stored title and channel.
import { readFile, writeFile } from "node:fs/promises";

const path = new URL("../content/grammar/videos.json", import.meta.url);
const points = new URL("../content/grammar/points.json", import.meta.url);
const update = process.argv.includes("--update");
const data = JSON.parse(await readFile(path, "utf8"));
const known = new Set(JSON.parse(await readFile(points, "utf8")).points.map((point) => point.id));
const problems = [];

for (const video of data.videos) {
  if (!known.has(video.point)) problems.push(`${video.youtube}: unknown grammar point ${video.point}`);
  const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${video.youtube}`)}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (!response.ok) {
    problems.push(`${video.youtube} (${video.point}): HTTP ${response.status}, the video is gone or private`);
    continue;
  }
  const { title, author_name: channel } = await response.json();
  if (update) Object.assign(video, { title, channel });
  else if (title !== video.title || channel !== video.channel) problems.push(`${video.youtube}: now “${title}” by ${channel}; check it still fits, then run with --update`);
  console.log(`ok ${video.youtube} ${video.point} · ${title} · ${channel}`);
}

if (update) await writeFile(path, JSON.stringify(data, null, 2) + "\n");
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
