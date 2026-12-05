import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  const screenshot = (name: string, label: string) =>
    ({ src: `/landing/${name}-es.webp`, sizes: "390x844", type: "image/webp", form_factor: "narrow" as const, label });
  return {
    id: "/app",
    name: "Hanlu · Aprende chino",
    short_name: "Hanlu",
    description: "Aprende chino paso a paso, del HSK 1 al HSK 3, en español o inglés.",
    lang: "es",
    dir: "ltr",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    // Tablets are often used in landscape; let the device decide.
    orientation: "any",
    background_color: "#F3E6CC",
    theme_color: "#6e2821",
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    screenshots: [
      screenshot("learn", "La ruta de aprendizaje"),
      screenshot("lesson", "Una lección"),
      screenshot("practice", "Repaso de palabras"),
      screenshot("reader", "Lecturas con pinyin"),
    ],
  };
}
