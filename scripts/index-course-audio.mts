import { readdir, writeFile } from "node:fs/promises";
import { audioIndex, audioRoot, courseAudioInventory } from "./course-audio-inventory.mjs";

const inventory = await courseAudioInventory();
if (process.argv.includes("--publish-index")) {
  const files = new Set(await readdir(audioRoot));
  const missing = [...inventory.keys()].filter((id) => !files.delete(`${id}.mp3`));
  if (missing.length || files.size) throw new Error(`${missing.length} missing clips and ${files.size} extra files`);
  await writeFile(audioIndex, `${JSON.stringify([...inventory.keys()].sort())}\n`);
  console.log(`${inventory.size} course audio clips indexed`);
} else {
  process.stdout.write(`${JSON.stringify(Object.fromEntries(inventory))}\n`);
}
