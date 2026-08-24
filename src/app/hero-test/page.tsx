"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { caseStudies } from "@/content/case-studies";

/**
 * "Figma IRL" board — the portfolio as an infinite Figma canvas (dark mode).
 * Pan (drag canvas / scroll), zoom (⌘/Ctrl+scroll / controls), move frames,
 * resize frames from the corners, edit position/size/appearance in the
 * inspector, and add new frames with the Frame tool.
 */

const BLUE = "#0d99ff";
const MIN = 120;

type Kind = "hero" | "work" | "about" | "contact" | "blank";
type Frame = {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  radius: number;
  opacity: number;
  kind: Kind;
  href?: string;
  slug?: string;
};

const WORK_POS: Record<string, [number, number]> = {
  hoomanlabs: [700, 60],
  motion: [1200, 140],
  plivo: [760, 520],
  mrig: [1260, 600],
};

const INITIAL_FRAMES: Frame[] = [
  { id: "hero", name: "Hero", x: 60, y: 340, w: 540, h: 360, radius: 16, opacity: 100, kind: "hero" },
  ...caseStudies.map((cs) => {
    const [x, y] = WORK_POS[cs.slug] ?? [1700, 300];
    return { id: cs.slug, name: cs.shortName ?? cs.title, x, y, w: 440, h: 380, radius: 12, opacity: 100, kind: "work" as const, href: cs.href, slug: cs.slug };
  }),
  { id: "about", name: "About", x: 60, y: 780, w: 440, h: 240, radius: 12, opacity: 100, kind: "about", href: "/about" },
  { id: "contact", name: "Contact", x: 560, y: 1000, w: 380, h: 220, radius: 12, opacity: 100, kind: "contact", href: "/contact" },
];

/* -------------------------------- Icons -------------------------------- */
function Icon({ d, size = 16 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}
const IcCursor = "m3 3 7.5 18 2.5-7.5L20.5 11 3 3Z";
const IcFrame = "M8 3v18M16 3v18M3 8h18M3 16h18";
const IcRect = "M4 5h16v14H4z";
const IcPen = "M12 19l7-7-4-4-7 7-1 5 5-1Z";
const IcText = "M5 6h14M12 6v12M9 18h6";
const IcComment = "M21 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v10Z";

const CORNERS: { id: string; pos: string; cursor: string }[] = [
  { id: "nw", pos: "-left-1.5 -top-1.5", cursor: "nwse-resize" },
  { id: "ne", pos: "-right-1.5 -top-1.5", cursor: "nesw-resize" },
  { id: "sw", pos: "-left-1.5 -bottom-1.5", cursor: "nesw-resize" },
  { id: "se", pos: "-right-1.5 -bottom-1.5", cursor: "nwse-resize" },
];

/* ------------------------------- Component ------------------------------ */
export default function FigmaBoard() {
  const [frames, setFrames] = useState<Frame[]>(INITIAL_FRAMES);
  const [selected, setSelected] = useState<string>("hero");
  const [view, setView] = useState({ x: 40, y: 10, scale: 0.62 });
  const canvasRef = useRef<HTMLDivElement>(null);
  const counter = useRef(1);
  const g = useRef<{ mode: "none" | "pan" | "frame" | "resize"; id?: string; corner?: string; sx: number; sy: number; ox: number; oy: number; ow: number; oh: number; moved: boolean }>({
    mode: "none", sx: 0, sy: 0, ox: 0, oy: 0, ow: 0, oh: 0, moved: false,
  });

  const sel = frames.find((f) => f.id === selected) ?? frames[0];

  const update = (id: string, patch: Partial<Frame>) =>
    setFrames((fs) => fs.map((f) => (f.id === id ? { ...f, ...patch } : f)));

  // Native wheel: scroll = pan, ⌘/Ctrl+scroll = zoom toward cursor.
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        const rect = el.getBoundingClientRect();
        const cx = e.clientX - rect.left;
        const cy = e.clientY - rect.top;
        setView((v) => {
          const ns = Math.min(1.8, Math.max(0.2, v.scale * (1 - e.deltaY * 0.0015)));
          const k = ns / v.scale;
          return { scale: ns, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k };
        });
      } else {
        setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  function onPointerDown(e: React.PointerEvent) {
    const t = e.target as HTMLElement;
    const handleEl = t.closest("[data-handle]");
    const frameEl = t.closest("[data-frame-id]");
    if (handleEl && frameEl) {
      const id = frameEl.getAttribute("data-frame-id")!;
      const f = frames.find((fr) => fr.id === id)!;
      g.current = { mode: "resize", id, corner: handleEl.getAttribute("data-handle")!, sx: e.clientX, sy: e.clientY, ox: f.x, oy: f.y, ow: f.w, oh: f.h, moved: false };
      setSelected(id);
    } else if (frameEl) {
      const id = frameEl.getAttribute("data-frame-id")!;
      const f = frames.find((fr) => fr.id === id)!;
      g.current = { mode: "frame", id, sx: e.clientX, sy: e.clientY, ox: f.x, oy: f.y, ow: f.w, oh: f.h, moved: false };
      setSelected(id);
    } else {
      g.current = { mode: "pan", sx: e.clientX, sy: e.clientY, ox: view.x, oy: view.y, ow: 0, oh: 0, moved: false };
    }
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent) {
    const gc = g.current;
    if (gc.mode === "none") return;
    const dx = e.clientX - gc.sx;
    const dy = e.clientY - gc.sy;
    if (Math.abs(dx) + Math.abs(dy) > 3) gc.moved = true;
    const cdx = dx / view.scale;
    const cdy = dy / view.scale;
    if (gc.mode === "pan") {
      setView((v) => ({ ...v, x: gc.ox + dx, y: gc.oy + dy }));
    } else if (gc.mode === "frame") {
      update(gc.id!, { x: Math.round(gc.ox + cdx), y: Math.round(gc.oy + cdy) });
    } else if (gc.mode === "resize") {
      const c = gc.corner!;
      let x = gc.ox, y = gc.oy, w = gc.ow, h = gc.oh;
      if (c.includes("e")) w = gc.ow + cdx;
      if (c.includes("s")) h = gc.oh + cdy;
      if (c.includes("w")) { w = gc.ow - cdx; x = gc.ox + cdx; }
      if (c.includes("n")) { h = gc.oh - cdy; y = gc.oy + cdy; }
      if (w < MIN) { if (c.includes("w")) x = gc.ox + (gc.ow - MIN); w = MIN; }
      if (h < MIN) { if (c.includes("n")) y = gc.oy + (gc.oh - MIN); h = MIN; }
      update(gc.id!, { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) });
    }
  }
  function onPointerUp() {
    g.current.mode = "none";
  }
  function zoom(dir: number) {
    setView((v) => ({ ...v, scale: Math.min(1.8, Math.max(0.2, +(v.scale + dir).toFixed(2))) }));
  }
  function addFrame() {
    counter.current += 1;
    const id = `frame-${counter.current}`;
    const cx = Math.round((300 - view.x) / view.scale);
    const cy = Math.round((240 - view.y) / view.scale);
    setFrames((fs) => [...fs, { id, name: `Frame ${counter.current}`, x: cx, y: cy, w: 320, h: 240, radius: 12, opacity: 100, kind: "blank" }]);
    setSelected(id);
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#1e1e1e] text-[13px] text-neutral-300">
      {/* ============ Top toolbar ============ */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/10 bg-[#2c2c2c] px-3">
        <div className="flex items-center gap-1">
          {[
            { d: IcCursor, action: () => {}, active: true, title: "Move" },
            { d: IcFrame, action: addFrame, active: false, title: "Frame — add" },
            { d: IcRect, action: addFrame, active: false, title: "Rectangle" },
            { d: IcPen, action: () => {}, active: false, title: "Pen" },
            { d: IcText, action: () => {}, active: false, title: "Text" },
            { d: IcComment, action: () => {}, active: false, title: "Comment" },
          ].map((t, i) => (
            <button key={i} title={t.title} onClick={t.action} className={`grid h-8 w-8 place-items-center rounded-md transition-colors ${t.active ? "bg-[#0d99ff] text-white" : "text-neutral-300 hover:bg-white/10"}`}>
              <Icon d={t.d} />
            </button>
          ))}
        </div>
        <div className="hidden items-center gap-2 text-[13px] font-medium text-neutral-200 sm:flex">
          <span className="text-neutral-500">Vidhan Dubey</span>
          <span className="text-neutral-600">/</span>
          <span>Portfolio</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={addFrame} className="hidden rounded-md border border-white/15 px-2.5 py-1.5 text-[13px] text-neutral-200 hover:bg-white/10 sm:inline">+ Frame</button>
          <Link href="/contact" className="rounded-md bg-[#0d99ff] px-3 py-1.5 text-[13px] font-medium text-white hover:brightness-110">Share</Link>
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#f24e1e] text-[11px] font-semibold text-white">V</span>
        </div>
      </div>

      {/* ============ Body ============ */}
      <div className="flex min-h-0 flex-1">
        {/* Left: layers */}
        <aside className="hidden w-56 shrink-0 flex-col border-r border-white/10 bg-[#2c2c2c] lg:flex">
          <div className="flex gap-4 border-b border-white/10 px-4 py-2.5 text-[13px] font-medium">
            <span className="text-neutral-100">File</span>
            <span className="text-neutral-500">Assets</span>
          </div>
          <div className="px-2 py-2">
            <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">Pages</p>
            <div className="rounded-md bg-white/5 px-2 py-1.5 text-[13px]">Portfolio</div>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 px-3 pt-2">
            <p className="py-1 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">Frames</p>
            <button onClick={addFrame} title="Add frame" className="grid h-5 w-5 place-items-center rounded text-neutral-400 hover:bg-white/10 hover:text-neutral-100">+</button>
          </div>
          <div className="overflow-y-auto px-1 pb-2">
            {frames.map((f) => (
              <button
                key={f.id}
                onClick={() => setSelected(f.id)}
                className={`flex w-full items-center gap-2 rounded-md py-1.5 pl-3 pr-2 text-left text-[13px] transition-colors ${selected === f.id ? "bg-[#0d99ff]/15 text-[#4cb3ff]" : "text-neutral-300 hover:bg-white/5"}`}
              >
                <span className={selected === f.id ? "text-[#4cb3ff]" : "text-neutral-500"}>
                  <Icon d={IcFrame} size={14} />
                </span>
                {f.name}
              </button>
            ))}
          </div>
        </aside>

        {/* Center: canvas */}
        <main
          ref={canvasRef}
          className="relative min-w-0 flex-1 cursor-grab select-none touch-none overflow-hidden bg-[#1e1e1e] active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
        >
          <div aria-hidden className="absolute inset-0" style={{ backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)", backgroundSize: "24px 24px", backgroundPosition: `${view.x}px ${view.y}px` }} />

          <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}>
            {frames.map((f) => (
              <FrameNode key={f.id} frame={f} selected={selected === f.id} noNav={() => g.current.moved} />
            ))}
          </div>

          <div className="absolute bottom-4 right-4 flex items-center gap-1 rounded-lg border border-white/10 bg-[#2c2c2c] p-1 shadow-lg">
            <button onClick={() => zoom(-0.1)} className="grid h-7 w-7 place-items-center rounded text-neutral-300 hover:bg-white/10">–</button>
            <span className="w-11 text-center text-[12px] tabular-nums text-neutral-400">{Math.round(view.scale * 100)}%</span>
            <button onClick={() => zoom(0.1)} className="grid h-7 w-7 place-items-center rounded text-neutral-300 hover:bg-white/10">+</button>
          </div>

          <p className="pointer-events-none absolute bottom-5 left-4 text-[12px] text-neutral-500">drag to pan · scroll to move · ⌘+scroll to zoom · drag a frame to move · corners to resize</p>
        </main>

        {/* Right: properties */}
        <aside className="hidden w-64 shrink-0 flex-col overflow-y-auto border-l border-white/10 bg-[#2c2c2c] lg:flex">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-[13px] font-medium">
            <div className="flex gap-4">
              <span className="text-neutral-100">Design</span>
              <span className="text-neutral-500">Prototype</span>
            </div>
            <span className="text-neutral-500">{Math.round(view.scale * 100)}%</span>
          </div>

          {/* Position */}
          <Section title="Position">
            <div className="mb-3 flex items-center gap-1">
              {["M4 6v12M4 6h9M4 12h6M4 18h9", "M12 6v12M7 6h10M9 12h6M7 18h10", "M20 6v12M11 6h9M14 12h6M11 18h9", "M4 4h16M12 4v9M6 13h12M9 20h6", "M4 12h16M12 4v6M6 10h12M9 14h6"].map((d, i) => (
                <button key={i} className="grid h-7 w-7 place-items-center rounded text-neutral-400 hover:bg-white/10 hover:text-neutral-100">
                  <Icon d={d} size={14} />
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <NumField label="X" value={sel.x} onChange={(v) => update(sel.id, { x: v })} />
              <NumField label="Y" value={sel.y} onChange={(v) => update(sel.id, { y: v })} />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <NumField label="W" value={sel.w} onChange={(v) => update(sel.id, { w: Math.max(MIN, v) })} />
              <NumField label="H" value={sel.h} onChange={(v) => update(sel.id, { h: Math.max(MIN, v) })} />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div className="flex items-center gap-1.5 rounded-md border border-white/10 px-2 py-1.5">
                <span className="text-neutral-500">∠</span>
                <span className="text-neutral-200">0°</span>
              </div>
            </div>
          </Section>

          <Divider />

          {/* Appearance */}
          <Section title="Appearance">
            <div className="grid grid-cols-2 gap-2">
              <NumField label="Opacity" value={sel.opacity} suffix="%" onChange={(v) => update(sel.id, { opacity: Math.max(0, Math.min(100, v)) })} />
              <NumField label="Radius" value={sel.radius} onChange={(v) => update(sel.id, { radius: Math.max(0, v) })} />
            </div>
          </Section>

          <Divider />

          {/* Case study meta */}
          <Section title="Frame">
            <div className="flex items-center justify-between py-0.5">
              <span className="text-neutral-500">Type</span>
              <span className="capitalize text-neutral-200">{sel.kind === "work" ? "Case study" : sel.kind}</span>
            </div>
            {sel.href && (
              <div className="flex items-center justify-between py-0.5">
                <span className="text-neutral-500">Link</span>
                <span className="max-w-[130px] truncate text-neutral-200">{sel.href}</span>
              </div>
            )}
          </Section>

          <div className="mt-auto border-t border-white/10 p-4">
            <Link href={sel.href ?? "/contact"} className="block rounded-md bg-white py-2 text-center text-[13px] font-medium text-neutral-900 hover:bg-neutral-200">
              {sel.href ? `Open ${sel.name}` : "Get in touch"}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ----------------------------- Frame node ---------------------------- */
function FrameNode({ frame, selected, noNav }: { frame: Frame; selected: boolean; noNav: () => boolean }) {
  const cs = frame.slug ? caseStudies.find((c) => c.slug === frame.slug) : undefined;

  const inner = (
    <div className="pointer-events-none relative h-full w-full overflow-hidden bg-white shadow-[0_16px_50px_-20px_rgba(0,0,0,0.7)]" style={{ borderRadius: frame.radius, opacity: frame.opacity / 100 }}>
      {frame.kind === "hero" && (
        <div className="flex h-full flex-col justify-center px-10">
          <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-neutral-900">Design it,<br />then ship it.</h1>
          <p className="mt-5 max-w-sm text-lg text-neutral-500">Product designer who designs and ships end-to-end.</p>
          <span className="mt-7 inline-flex w-fit items-center rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white">Contact</span>
        </div>
      )}
      {frame.kind === "work" && cs && (
        <div className="flex h-full flex-col">
          <div className="relative flex-1" style={{ backgroundColor: cs.accent ?? "#404040" }}>
            {cs.cover && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cs.cover} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
            )}
          </div>
          <div className="p-5">
            <p className="text-sm text-neutral-500">{[cs.shortName, ...(cs.tags ?? []).slice(0, 1)].join(" · ")}</p>
            <h3 className="mt-1 text-lg font-bold leading-snug tracking-tight text-neutral-900">{cs.title}</h3>
          </div>
        </div>
      )}
      {frame.kind === "about" && (
        <div className="flex h-full flex-col justify-center px-8">
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900">About</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-neutral-600">I&apos;m Vidhan, a product designer who codes. I care about the small details that turn a working product into one people enjoy using.</p>
        </div>
      )}
      {frame.kind === "contact" && (
        <div className="flex h-full flex-col justify-center px-8">
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900">Let&apos;s talk</h2>
          <p className="mt-2 text-[15px] text-neutral-600">vidhandubey03@gmail.com</p>
          <span className="mt-5 inline-flex w-fit items-center rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white">Get in touch</span>
        </div>
      )}
      {frame.kind === "blank" && (
        <div className="grid h-full place-items-center text-sm text-neutral-300">{frame.name}</div>
      )}
    </div>
  );

  const label = (
    <span className="absolute -top-6 left-0 whitespace-nowrap text-[13px] font-medium" style={{ color: selected ? "#4cb3ff" : "#8a8a8a" }}>
      {frame.name}
    </span>
  );

  const selection = selected && (
    <>
      <span aria-hidden className="pointer-events-none absolute -inset-[3px] rounded-[3px] border-2" style={{ borderColor: BLUE }} />
      {CORNERS.map((c) => (
        <span key={c.id} data-handle={c.id} className={`absolute ${c.pos} h-3 w-3 rounded-[2px] border-2 bg-white`} style={{ borderColor: BLUE, cursor: c.cursor, pointerEvents: "auto" }} />
      ))}
      <span aria-hidden className="pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded px-1.5 py-0.5 text-[12px] font-medium text-white" style={{ background: BLUE }}>
        {frame.w} × {frame.h}
      </span>
    </>
  );

  const style = { left: frame.x, top: frame.y, width: frame.w, height: frame.h } as const;

  if (frame.href) {
    return (
      <Link href={frame.href} data-frame-id={frame.id} draggable={false} className="absolute block cursor-pointer" style={style} onClick={(e) => { if (noNav()) e.preventDefault(); }} onDragStart={(e) => e.preventDefault()}>
        {label}
        {inner}
        {selection}
      </Link>
    );
  }
  return (
    <div data-frame-id={frame.id} className="absolute block cursor-pointer" style={style}>
      {label}
      {inner}
      {selection}
    </div>
  );
}

/* ------------------------------ UI helpers ------------------------------ */
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="px-4 py-3">
      <p className="mb-2.5 text-[13px] font-medium text-neutral-100">{title}</p>
      {children}
    </div>
  );
}

function NumField({ label, value, onChange, suffix }: { label: string; value: number; onChange: (v: number) => void; suffix?: string }) {
  return (
    <label className="flex items-center gap-1.5 rounded-md border border-white/10 px-2 py-1.5 focus-within:border-[#0d99ff]">
      <span className="text-neutral-500">{label}</span>
      <input
        type="number"
        value={Math.round(value)}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="w-full min-w-0 bg-transparent text-neutral-100 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
      />
      {suffix && <span className="text-neutral-500">{suffix}</span>}
    </label>
  );
}

function Divider() {
  return <div className="h-px bg-white/10" />;
}
