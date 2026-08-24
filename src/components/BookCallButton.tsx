"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

declare global {
  interface Window {
    Calendly?: {
      initPopupWidget: (opts: { url: string }) => void;
      initInlineWidget?: (opts: { url: string; parentElement: HTMLElement }) => void;
    };
  }
}

const SCRIPT_SRC = "https://assets.calendly.com/assets/external/widget.js";
const CSS_HREF = "https://assets.calendly.com/assets/external/widget.css";

/** Load Calendly's script + stylesheet once; resolve when the global is ready. */
function ensureCalendly(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return;
    if (!document.querySelector(`link[href="${CSS_HREF}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = CSS_HREF;
      document.head.appendChild(link);
    }
    if (window.Calendly) return resolve();
    let script = document.getElementById("calendly-widget-js") as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = "calendly-widget-js";
      script.src = SCRIPT_SRC;
      script.async = true;
      document.body.appendChild(script);
    }
    if (window.Calendly) return resolve();
    script.addEventListener("load", () => resolve(), { once: true });
  });
}

/**
 * Button that opens a site-styled modal with the Calendly scheduler embedded
 * inline (theme-aware). Same booking flow as Calendly's own popup, wrapped
 * in our own components. Assets preload on mount so it opens instantly.
 */
export function BookCallButton({
  url,
  className,
  children,
}: {
  url: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    void ensureCalendly();
  }, []);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {children ?? (
          <>
            <CalendarIcon /> Book a call
          </>
        )}
      </button>
      {open && <BookCallModal url={url} onClose={() => setOpen(false)} />}
    </>
  );
}

function BookCallModal({ url, onClose }: { url: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  // Lock scroll + close on Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  // Embed the Calendly inline widget, themed to the current mode.
  useEffect(() => {
    let cancelled = false;
    void ensureCalendly().then(() => {
      if (cancelled || !ref.current || !window.Calendly?.initInlineWidget) return;
      const dark = document.documentElement.classList.contains("dark");
      const params = new URLSearchParams({
        hide_gdpr_banner: "1",
        ...(dark
          ? { background_color: "141414", text_color: "e6e6e6", primary_color: "f0603a" }
          : { primary_color: "171717" }),
      });
      ref.current.innerHTML = "";
      window.Calendly.initInlineWidget({
        url: `${url}?${params.toString()}`,
        parentElement: ref.current,
      });
    });
    return () => {
      cancelled = true;
    };
  }, [url]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6" role="dialog" aria-modal="true" aria-label="Book a call">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="relative z-10 flex w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] dark:border-neutral-800 dark:bg-neutral-950">
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-3 dark:border-neutral-800">
          <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
            Book a 30-min call
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-8 w-8 place-items-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div
          ref={ref}
          className="bg-white dark:bg-[#141414]"
          style={{ height: "min(78vh, 680px)", minWidth: 320 }}
        />
      </div>
    </div>,
    document.body
  );
}

export function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}
