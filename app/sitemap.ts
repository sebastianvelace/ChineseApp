import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** The public pages. The app itself lives at /app and keeps its state in the browser. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/` },
    { url: `${SITE_URL}/privacy` },
    { url: `${SITE_URL}/terms` },
  ];
}
