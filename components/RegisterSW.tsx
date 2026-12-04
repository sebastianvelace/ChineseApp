"use client";

import { useEffect } from "react";
import { rewarmAfterControl } from "@/lib/warm-shell";

export function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    // The worker claims open pages on activation. Re-warm the cache instead of
    // reloading: a reload would throw a new learner back to the start of onboarding.
    const onControl = () => {
      if (navigator.onLine) void rewarmAfterControl(`${window.location.pathname}${window.location.search}`);
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControl);
    navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    // Stroke files are not part of the install, so activation stays fast; fetch the missing ones now.
    void navigator.serviceWorker.ready.then((registration) => {
      if (navigator.onLine) registration.active?.postMessage({ type: "warm-strokes" });
    });
    return () => navigator.serviceWorker.removeEventListener("controllerchange", onControl);
  }, []);
  return null;
}
