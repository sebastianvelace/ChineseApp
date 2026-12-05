import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hanlu",
    short_name: "Hanlu",
    description: "Learn Chinese, one step at a time.",
    start_url: "/app",
    display: "standalone",
    // Tablets are often used in landscape; let the device decide.
    orientation: "any",
    background_color: "#F3E6CC",
    theme_color: "#6e2821",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
