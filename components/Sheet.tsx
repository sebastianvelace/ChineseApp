"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { DRAWER, SMOOTH, prefersReducedMotion, project, releaseVelocity, rubberband, runSpring, type SpringParams, type SpringState } from "@/lib/spring";

/**
 * Bottom sheet that enters from the bottom and leaves the same way.
 * Drag the top bar to move it 1:1; a flick down dismisses it, a short pull springs back.
 * Every motion starts from the on-screen position, so it can be grabbed mid-flight.
 */
export function Sheet({
  title,
  closeLabel,
  onClose,
  children,
}: {
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const offset = useRef<SpringState>({ value: 0, velocity: 0 });
  const cancel = useRef<(() => void) | null>(null);
  const closing = useRef(false);
  const drag = useRef<{ pointerId: number; startY: number; startOffset: number; samples: { y: number; t: number }[] } | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const height = useCallback(() => panel.current?.getBoundingClientRect().height ?? window.innerHeight, []);

  const paint = useCallback((value: number) => {
    const node = panel.current;
    if (!node) return;
    node.style.transform = `translate3d(0, ${value}px, 0)`;
    if (scrim.current) scrim.current.style.opacity = String(Math.max(0, Math.min(1, 1 - value / height())));
  }, [height]);

  const animateTo = useCallback((target: number, params: SpringParams, onRest?: () => void) => {
    cancel.current?.();
    cancel.current = runSpring(offset.current, target, params, (state) => {
      offset.current = state;
      paint(state.value);
    }, onRest);
  }, [paint]);

  const requestClose = useCallback((velocity = 0) => {
    if (closing.current) return;
    closing.current = true;
    if (prefersReducedMotion()) {
      onCloseRef.current();
      return;
    }
    offset.current = { value: offset.current.value, velocity };
    animateTo(height(), SMOOTH, () => onCloseRef.current());
  }, [animateTo, height]);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) {
      offset.current = { value: 0, velocity: 0 };
      paint(0);
      return;
    }
    offset.current = { value: height(), velocity: 0 };
    paint(offset.current.value);
    animateTo(0, SMOOTH);
    return () => cancel.current?.();
  }, [animateTo, height, paint]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") requestClose();
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [requestClose]);

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button")) return;
    if (closing.current) closing.current = false;
    cancel.current?.();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Capture can fail for a pointer the browser no longer tracks; tracking still works in bounds.
    }
    drag.current = { pointerId: event.pointerId, startY: event.clientY, startOffset: offset.current.value, samples: [{ y: event.clientY, t: event.timeStamp }] };
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || state.pointerId !== event.pointerId) return;
    const raw = state.startOffset + (event.clientY - state.startY);
    const value = raw < 0 ? rubberband(raw, height()) : raw;
    offset.current = { value, velocity: 0 };
    state.samples = [...state.samples.slice(-5), { y: event.clientY, t: event.timeStamp }];
    paint(value);
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || state.pointerId !== event.pointerId) return;
    drag.current = null;
    const velocity = releaseVelocity(state.samples);
    const resting = offset.current.value + project(velocity);
    if (resting > height() / 2) {
      requestClose(velocity);
      return;
    }
    offset.current = { value: offset.current.value, velocity };
    animateTo(0, DRAWER);
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center lg:items-center">
      <div ref={scrim} className="sheet-scrim absolute inset-0 bg-black/45" onClick={() => requestClose()} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        className="sheet-panel material-thick relative w-full max-w-[480px] rounded-t-[28px] px-5 pb-[max(2rem,env(safe-area-inset-bottom))] lg:rounded-[28px] lg:pb-8"
      >
        <div
          className="-mx-5 cursor-grab touch-none px-5 pt-2 active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="mx-auto h-1.5 w-10 rounded-full bg-ink/20" aria-hidden />
          <div className="mt-2 mb-3 flex items-center justify-between">
            <h2 id="sheet-title" className="text-lg font-bold tracking-[-0.01em]">
              {title}
            </h2>
            <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full text-muted" aria-label={closeLabel} onClick={() => requestClose()}>
              <X size={22} aria-hidden />
            </button>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
