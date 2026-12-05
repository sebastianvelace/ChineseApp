"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { dragonSpine, flyDragon, restingDragon, scrollProgress, type DragonFlight } from "@/lib/glide";

function paintDragon(context: CanvasRenderingContext2D, image: HTMLImageElement, flight: DragonFlight, width: number, artHeight: number, pixelRatio: number) {
  const { canvas } = context;
  context.resetTransform();
  context.clearRect(0, 0, canvas.width, canvas.height);
  const bands = Math.max(20, Math.ceil(width / 5));
  const bandWidth = width / bands;
  const sourceBand = image.naturalWidth / bands;
  const inset = (canvas.height / pixelRatio - artHeight) / 2;

  // Paint tail to head. Adjacent strips share endpoints and overlap by a fraction of a pixel.
  let start = dragonSpine(flight, 0, width, artHeight);
  for (let band = 0; band < bands; band += 1) {
    const end = dragonSpine(flight, (band + 1) / bands, width, artHeight);
    const scale = (end.x - start.x) / bandWidth;
    const slope = (end.y - start.y) / bandWidth;
    const overlap = band < bands - 1 ? 0.45 / pixelRatio : 0;
    context.setTransform(scale * pixelRatio, slope * pixelRatio, 0, pixelRatio, start.x * pixelRatio, (inset + start.y) * pixelRatio);
    context.drawImage(image, band * sourceBand, 0, sourceBand + overlap * sourceBand / bandWidth, image.naturalHeight, 0, 0, bandWidth + overlap, artHeight);
    start = end;
  }
}

/** The header dragon flies along the space between the brand and the links as the page scrolls. Still with reduced motion. */
export function SiteDragon() {
  const laneRef = useRef<HTMLDivElement>(null);
  const dragonRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const lane = laneRef.current;
    const dragon = dragonRef.current;
    const image = imageRef.current;
    const canvas = canvasRef.current;
    if (!lane || !dragon || !image || !canvas) return;
    const context = canvas.getContext("2d");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let travel = 0;
    let flight = restingDragon(0);
    let width = 0;
    let artHeight = 0;
    let pixelRatio = 1;

    const target = () => motion.matches ? 0.5 : scrollProgress(window.scrollY, document.documentElement.scrollHeight, window.innerHeight);
    const paint = () => {
      dragon.style.setProperty("--dragon-x", `${flight.position * travel}px`);
      dragon.dataset.facing = flight.direction;
      if (motion.matches || !context || !image.naturalWidth || !width || !artHeight) return;
      paintDragon(context, image, flight, width, artHeight, pixelRatio);
      dragon.dataset.animated = "";
    };

    const step = (now: number) => {
      frame = 0;
      const goal = target();
      const elapsed = last ? Math.min(48, now - last) : 16;
      last = now;
      flight = flyDragon(flight, goal, elapsed);
      paint();
      if (flight.moving) frame = window.requestAnimationFrame(step);
      else last = 0;
    };

    const schedule = () => {
      if (!frame && travel > 0 && !motion.matches) frame = window.requestAnimationFrame(step);
    };

    const measure = () => {
      travel = Math.max(0, lane.clientWidth - dragon.offsetWidth);
      width = canvas.clientWidth;
      artHeight = image.offsetHeight;
      pixelRatio = Math.min(2, window.devicePixelRatio || 1);
      if (width && artHeight && !motion.matches) {
        canvas.width = Math.round(width * pixelRatio);
        canvas.height = Math.round(canvas.clientHeight * pixelRatio);
      }
      paint();
    };

    const reset = () => {
      window.cancelAnimationFrame(frame);
      frame = last = 0;
      delete dragon.dataset.animated;
      flight = restingDragon(target());
      measure();
    };

    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(lane);
    observer?.observe(dragon);
    image.addEventListener("load", measure);
    window.addEventListener("scroll", schedule, { passive: true });
    motion.addEventListener("change", reset);
    reset();
    return () => {
      observer?.disconnect();
      image.removeEventListener("load", measure);
      window.removeEventListener("scroll", schedule);
      motion.removeEventListener("change", reset);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={laneRef} className="site-dragon-lane" aria-hidden="true">
      <div ref={dragonRef} className="site-dragon" data-facing="right">
        <Image ref={imageRef} src="/art/hanlu-dragon-flight.webp" alt="" width={780} height={253} unoptimized />
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
