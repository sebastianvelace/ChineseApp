"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { loadCourseText } from "@/lib/course-text";
import { rewarmAfterControl } from "@/lib/warm-shell";

export function RegisterSW() {
  const pathname = usePathname();
  const studying = pathname === "/app" || pathname.startsWith("/app/");

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!studying || process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    let active = true;
    // The worker claims open pages on activation. Re-warm the cache instead of
    // reloading: a reload would throw a new learner back to the start of onboarding.
    const onControl = () => {
      if (!navigator.onLine) return;
      void rewarmAfterControl(`${window.location.pathname}${window.location.search}`);
      void loadCourseText().catch(() => undefined);
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControl);
    void navigator.serviceWorker.ready.then((registration) => {
      if (!active || !navigator.onLine) return;
      registration.active?.postMessage({ type: "warm-strokes" });
      registration.active?.postMessage({ type: "warm-starter-audio" });
      if (navigator.serviceWorker.controller) void loadCourseText().catch(() => undefined);
    });
    return () => {
      active = false;
      navigator.serviceWorker.removeEventListener("controllerchange", onControl);
    };
  }, [studying]);
  return null;
}
