"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";

/**
 * Below xl the right column lives in a panel that slides in from the right, opened by the three-line button.
 * Built on <dialog>: Escape, focus trapping and the inert page behind come from the browser.
 * Anything inside marked `data-drawer-close` closes the panel when clicked.
 */
export function RailDrawer({ children }: { children: React.ReactNode }) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);

  return (
    <>
      <button type="button" className="pressable flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-paper-sunken xl:hidden" aria-label={t("rail.open")} aria-expanded={open} onClick={() => setOpen(true)}>
        <Menu size={22} aria-hidden />
      </button>
      <dialog
        ref={dialog}
        className="rail-drawer"
        aria-label={t("rail.label")}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          // A click on the backdrop lands on the dialog itself.
          if (event.target === event.currentTarget || (event.target as HTMLElement).closest("[data-drawer-close], a[href]")) setOpen(false);
        }}
      >
        {open ? (
          <div className="flex min-h-full flex-col gap-4 p-5">
            <div className="flex items-center justify-between">
              <p className="text-lg font-bold">{t("rail.label")}</p>
              <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-ink" aria-label={t("sheet.close")} data-drawer-close>
                <X size={20} aria-hidden />
              </button>
            </div>
            {children}
          </div>
        ) : null}
      </dialog>
    </>
  );
}
