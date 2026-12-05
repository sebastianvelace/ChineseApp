"use client";

import { Lock, type LucideIcon } from "lucide-react";

/** Horizontal progress uses antique gold and a brighter gold for review. */
export function ProgressBar({ value, max, tone = "progress", label, size = "md" }: { value: number; max: number; tone?: "progress" | "review"; label: string; size?: "sm" | "md" }) {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <div
      className={`${size === "sm" ? "h-1.5" : "h-2.5"} w-full overflow-hidden rounded-full bg-track`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
    >
      <div className={`progress-fill h-full rounded-full ${tone === "review" ? "bg-reward" : "bg-progress"}`} style={{ width: `${ratio * 100}%` }} />
    </div>
  );
}

/** Circular meter (daily goal, HSK level): a quiet track and a vermilion stroke that turns green when full. */
export function GoalRing({ value, max, size = 72, label }: { value: number; max: number; size?: number; label: string }) {
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = max > 0 ? Math.min(1, value / max) : 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} className="shrink-0 -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--color-track)" strokeWidth={stroke} />
      <circle
        className="progress-ring"
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={ratio >= 1 ? "var(--color-correct)" : "var(--color-primary)"}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - ratio)}
      />
    </svg>
  );
}

export function Card({ children, className = "", as: Tag = "section", ...rest }: { children: React.ReactNode; className?: string; as?: "section" | "article" | "div" } & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag className={`rounded-[var(--radius-card)] bg-surface p-5 shadow-card ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

/** Small pill: counts, tags and status. */
export function Chip({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "accent" | "warm" }) {
  const look = tone === "accent" ? "bg-secondary-soft text-secondary-strong" : tone === "warm" ? "bg-reward/12 text-gold" : "bg-paper-sunken text-muted";
  return <span className={`inline-flex min-h-6 items-center rounded-full px-2.5 text-xs font-bold ${look}`}>{children}</span>;
}

/** Empty or first-run state: say what this place is for and what to do next. */
export function EmptyState({ icon: Icon, title, body, action }: { icon: LucideIcon; title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary-soft text-secondary" aria-hidden>
        <Icon size={26} />
      </span>
      <p className="mt-3 text-lg font-bold">{title}</p>
      <p className="mt-1 text-base text-muted">{body}</p>
      {action ? <div className="mt-4 w-full">{action}</div> : null}
    </div>
  );
}

export type SegmentOption<T> = { value: T; label: React.ReactNode; locked?: boolean };

/**
 * The one picker for a small set of choices (HSK level, track): a sunken pill with the chosen segment raised.
 * Locked options stay pickable and show a lock. `closesDrawer` lets a pick inside the right drawer close it.
 */
export function Segmented<T extends string | number>({ label, options, value, onChange, closesDrawer = false, className = "" }: { label: string; options: readonly SegmentOption<T>[]; value: T; onChange: (value: T) => void; closesDrawer?: boolean; className?: string }) {
  return (
    <div className={`segmented ${className}`} role="group" aria-label={label}>
      {options.map((option) => (
        <button key={String(option.value)} type="button" aria-pressed={value === option.value} data-drawer-close={closesDrawer ? "" : undefined} onClick={() => onChange(option.value)}>
          {option.locked ? <Lock size={13} aria-hidden /> : null}
          {option.label}
        </button>
      ))}
    </div>
  );
}
