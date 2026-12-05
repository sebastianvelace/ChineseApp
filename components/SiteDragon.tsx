"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { facing, glide, scrollProgress } from "@/lib/glide";

/** The header dragon flies along the space between the brand and the links as the page scrolls. Still with reduced motion. */
export function SiteDragon() {
  const laneRef = useRef<HTMLDivElement>(null);
  const dragonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lane = laneRef.current;
    const dragon = dragonRef.current;
    if (!lane || !dragon) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let travel = 0;
    let position = 0;
    let face: "left" | "right" = "right";

    const target = () => motion.matches ? 0.5 : scrollProgress(window.scrollY, document.documentElement.scrollHeight, window.innerHeight);
    const paint = () => {
      dragon.style.setProperty("--dragon-x", `${Math.round(position * travel * 10) / 10}px`);
      dragon.dataset.facing = face;
    };

    const step = (now: number) => {
      frame = 0;
      const goal = target();
      const elapsed = last ? Math.min(48, now - last) : 16;
      last = now;
      face = facing(face, position, goal);
      position = glide(position, goal, elapsed);
      paint();
      if (position !== goal) frame = window.requestAnimationFrame(step);
      else last = 0;
    };

    const schedule = () => {
      if (!frame && !motion.matches) frame = window.requestAnimationFrame(step);
    };

    const measure = () => {
      travel = Math.max(0, lane.clientWidth - dragon.offsetWidth);
      paint();
    };

    const reset = () => {
      window.cancelAnimationFrame(frame);
      frame = last = 0;
      position = target();
      face = "right";
      measure();
    };

    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(lane);
    observer?.observe(dragon);
    window.addEventListener("scroll", schedule, { passive: true });
    motion.addEventListener("change", reset);
    reset();
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      motion.removeEventListener("change", reset);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={laneRef} className="site-dragon-lane" aria-hidden="true">
      <div ref={dragonRef} className="site-dragon" data-facing="right">
        <Image src="/art/hanlu-dragon-flight.webp" alt="" width={780} height={253} unoptimized />
      </div>
    </div>
  );
}
