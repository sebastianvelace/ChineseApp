import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Progress is per browser. Prerender cannot read the clock (due dates, streaks).
  cacheComponents: false,
  partialPrefetching: false,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  // The app moved under /app when the landing page took over "/". Old links and bookmarks keep working.
  async redirects() {
    return ["learn", "lesson", "me", "onboarding", "practice", "read", "talk", "test", "unit", "word", "placement", "pinyin", "grammar", "situations"].map((route) => ({
      source: `/${route}/:path*`,
      destination: `/app/${route}/:path*`,
      permanent: true,
    }));
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
