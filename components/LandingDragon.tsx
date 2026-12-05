"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

type DragonSize = { width: number; height: number; artWidth: number; artHeight: number; pixelRatio: number };

/** Warp the transparent drawing in narrow bands, with the head anchored at the bottom. */
function paintDragon(context: CanvasRenderingContext2D, image: HTMLImageElement, size: DragonSize, head: number, tail: number, travel: number) {
  const { width, height, artWidth, artHeight, pixelRatio } = size;
  const insetX = (width - artWidth) / 2;
  const insetY = (height - artHeight) / 2;
  const lag = (tail - head) * travel;
  const stretch = Math.max(-insetY, Math.min(insetY, lag * 0.48));
  const swing = insetX * (0.65 + Math.min(0.35, Math.abs(lag) / Math.max(1, artHeight)));
  const phase = head * Math.PI * 4 + lag / Math.max(1, artHeight) * 5;

  function point(position: number) {
    const fromHead = 1 - position;
    const bend = fromHead ** 1.15;
    const sway = Math.sin(phase - fromHead * 5.5) * bend;
    return {
      x: insetX + (Math.sin(head * Math.PI * 2) * 0.22 + sway * 0.78) * swing,
      y: insetY + position * artHeight + stretch * bend,
    };
  }

  context.resetTransform();
  context.clearRect(0, 0, context.canvas.width, context.canvas.height);
  const bands = Math.max(12, Math.ceil(artHeight / 5));
  const sourceBand = image.naturalHeight / bands;
  const bandHeight = artHeight / bands;
  let start = point(0);
  for (let band = 0; band < bands; band += 1) {
    const end = point((band + 1) / bands);
    const shear = (end.x - start.x) / bandHeight;
    const scale = (end.y - start.y) / bandHeight;
    // A subpixel overlap keeps adjoining bands continuous when resampled.
    const overlap = band === bands - 1 ? 0 : 0.45 / pixelRatio;
    context.setTransform(pixelRatio, 0, shear * pixelRatio, scale * pixelRatio, start.x * pixelRatio, start.y * pixelRatio);
    context.drawImage(image, 0, band * sourceBand, image.naturalWidth, sourceBand + overlap * sourceBand / bandHeight, 0, 0, artWidth, bandHeight + overlap);
    start = end;
  }
}

export function LandingDragon() {
  const laneRef = useRef<HTMLDivElement>(null);
  const dragonRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const lane = laneRef.current;
    const dragon = dragonRef.current;
    const image = imageRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!lane || !dragon || !image || !canvas || !context) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let lastTime = 0;
    let head = 0;
    let tail = 0;
    let travel = 0;
    let size: DragonSize | null = null;

    const progress = () => {
      const range = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      return Math.min(1, Math.max(0, window.scrollY / range));
    };

    const draw = (now: number) => {
      frame = 0;
      if (!size || motion.matches) return;
      const target = progress();
      const elapsed = lastTime ? Math.min(48, now - lastTime) : 16;
      lastTime = now;
      head += (target - head) * (1 - Math.exp(-elapsed / 105));
      tail += (head - tail) * (1 - Math.exp(-elapsed / 175));
      const moving = Math.abs(target - head) + Math.abs(head - tail) > 0.001;
      if (!moving) {
        head = tail = target;
        lastTime = 0;
      }
      dragon.style.setProperty("--dragon-descent", `${head * travel}px`);
      paintDragon(context, image, size, head, tail, travel);
      dragon.dataset.live = "";
      if (moving) frame = window.requestAnimationFrame(draw);
    };

    const schedule = () => {
      if (!frame && size && !motion.matches) frame = window.requestAnimationFrame(draw);
    };

    const measure = () => {
      if (motion.matches || !image.naturalHeight) return;
      const width = dragon.clientWidth;
      const height = dragon.clientHeight;
      const artHeight = image.clientHeight;
      const artWidth = Math.min(image.clientWidth, artHeight * image.naturalWidth / image.naturalHeight);
      if (!width || !height || !artWidth || !artHeight) return;
      const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      travel = Math.max(0, lane.clientHeight - height);
      size = { width, height, artWidth, artHeight, pixelRatio };
      schedule();
    };

    const updateMotion = () => {
      window.cancelAnimationFrame(frame);
      frame = lastTime = 0;
      delete dragon.dataset.live;
      dragon.style.removeProperty("--dragon-descent");
      if (!motion.matches) {
        head = tail = progress();
        measure();
      }
    };

    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(lane);
    observer?.observe(dragon);
    image.addEventListener("load", measure);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    motion.addEventListener("change", updateMotion);
    updateMotion();

    return () => {
      observer?.disconnect();
      image.removeEventListener("load", measure);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      motion.removeEventListener("change", updateMotion);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={laneRef} className="landing-dragon" aria-hidden="true">
      <div ref={dragonRef} className="landing-dragon-body">
        <Image ref={imageRef} src="/art/hanlu-dragon-descent.webp" alt="" width={253} height={780} unoptimized />
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
