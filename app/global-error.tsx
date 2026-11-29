"use client"; // Error boundaries must be Client Components

import "./globals.css";

/**
 * Last resort when the root layout itself fails: no providers or translations
 * are available here, so the message is shown in both languages.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="es">
      <body style={{ margin: 0, minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f7f3ec", color: "#1c1917", fontFamily: "system-ui, sans-serif", textAlign: "center", padding: 24 }}>
        <main>
          <p style={{ fontSize: 56, margin: 0, color: "#2f54d1" }} aria-hidden>
            哎呀
          </p>
          <h1 style={{ fontSize: 28, margin: "16px 0 8px" }}>Algo salió mal · Something went wrong</h1>
          <p style={{ color: "#57534e", maxWidth: 420, margin: "0 auto" }}>Tu progreso sigue guardado en este dispositivo. · Your progress is still saved on this device.</p>
          <button type="button" onClick={() => retry()} style={{ marginTop: 24, minHeight: 48, padding: "0 24px", borderRadius: 14, border: 0, background: "#2f54d1", color: "#fff", fontWeight: 700, fontSize: 16, cursor: "pointer" }}>
            Reintentar · Try again
          </button>
        </main>
      </body>
    </html>
  );
}
