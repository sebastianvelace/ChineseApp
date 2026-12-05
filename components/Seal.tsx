/**
 * A single hanzi in a square chop, the app's mark in place of emoji.
 * `tone="stamp"` is the earned look (vermilion ink), `"line"` the quiet outline, `"muted"` the locked one.
 */
export function Seal({ char, tone = "line", size = "md", className = "" }: { char: string; tone?: "stamp" | "line" | "muted"; size?: "sm" | "md" | "lg"; className?: string }) {
  return (
    <span className={`seal ${className}`} data-tone={tone} data-size={size} aria-hidden>
      {char}
    </span>
  );
}
