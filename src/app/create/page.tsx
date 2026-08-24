import type { Metadata } from "next";
import Link from "next/link";
import { Press_Start_2P } from "next/font/google";
import { caseStudies } from "@/content/case-studies";

const pixel = Press_Start_2P({ weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Create mode, Vidhan Dubey",
  description:
    "A scrapbook version of the portfolio — notebook paper, sticky notes, and the projects laid out by hand.",
};

const CAVEAT = "var(--font-caveat), cursive";
const HAND = "var(--font-patrick-hand), cursive";

const TAGS = [
  { label: "Product Design", bg: "#f59e0b", emoji: "✏️" },
  { label: "Prototyping", bg: "#22c55e", emoji: "🧩" },
  { label: "Design Systems", bg: "#ec4899", emoji: "🎨" },
  { label: "Frontend & Code", bg: "#3b82f6", emoji: "⚡" },
];

/** Little taped/rotated sticky-note label. */
function Note({
  children,
  bg = "#fde68a",
  rotate = -2,
}: {
  children: React.ReactNode;
  bg?: string;
  rotate?: number;
}) {
  return (
    <span
      className="inline-block rounded-[3px] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-neutral-800 shadow-sm"
      style={{ background: bg, transform: `rotate(${rotate}deg)` }}
    >
      {children}
    </span>
  );
}

export default function CreatePage() {
  return (
    <div
      className="-mt-14 min-h-screen px-3 py-8 sm:px-6 sm:py-12"
      style={{
        background: "#c7ccd2",
        backgroundImage:
          "linear-gradient(#00000010 1px, transparent 1px), linear-gradient(90deg, #00000010 1px, transparent 1px)",
        backgroundSize: "26px 26px",
      }}
    >
      {/* Notebook sheet */}
      <div
        className="mx-auto max-w-3xl rounded-md bg-white px-5 pb-20 pt-6 shadow-[0_30px_60px_-25px_rgba(0,0,0,0.5)] sm:px-10"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to bottom, transparent 0 31px, #eef1f4 31px 32px)",
        }}
      >
        {/* mini top bar */}
        <div className="flex items-center justify-between">
          <span className={`${pixel.className} text-xs text-neutral-800`}>VD</span>
          <Link
            href="/"
            className="text-xs font-semibold uppercase tracking-[0.1em] text-neutral-500 hover:text-neutral-900"
          >
            ← standard version
          </Link>
        </div>

        {/* Hero */}
        <section className="mt-10 text-center text-neutral-900">
          <p className="text-sm text-neutral-500" style={{ fontFamily: HAND }}>
            my name is
          </p>

          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            <Note bg="#bbf7d0" rotate={-3}>
              made things
            </Note>
            <Note bg="#fde68a" rotate={2}>
              sweats details
            </Note>
          </div>

          <div className="mt-4 flex justify-center">
            <div
              className="inline-block rounded-lg border-[3px] border-[#f0603a] px-6 py-3"
              style={{ transform: "rotate(-1deg)" }}
            >
              <h1 className={`${pixel.className} text-3xl sm:text-5xl text-neutral-900`}>
                VIDHAN
              </h1>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <Note bg="#fde68a" rotate={-2}>
              Product Designer
            </Note>
            <Note bg="#e5e7eb" rotate={1}>
              ● open to good problems
            </Note>
            <Note bg="#bfdbfe" rotate={-2}>
              Bengaluru, IN
            </Note>
          </div>

          <h2 className="mx-auto mt-10 max-w-xl text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
            I design it, then I ship it. <span aria-hidden>🎯</span>
            <br />
            The details are the whole job. <span aria-hidden>🌸</span>
          </h2>

          <Link
            href="/contact"
            className="mt-7 inline-flex items-center gap-2 rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
          >
            <span aria-hidden>✦</span> Contact me
          </Link>
        </section>

        {/* About */}
        <section className="mt-20">
          <div className="flex justify-center">
            <span className="rounded-md border border-neutral-300 bg-white px-3 py-1 text-sm font-semibold">
              what&apos;s up
            </span>
          </div>

          <div className="mt-8 grid gap-8 sm:grid-cols-[1fr_180px] sm:items-start">
            <p
              className="text-xl leading-relaxed text-neutral-800"
              style={{ fontFamily: CAVEAT }}
            >
              I&apos;m a product designer who gets a little too into the small
              details, the edge cases everyone forgets, and shipping work that
              genuinely makes someone&apos;s day easier. I design end to end and
              build the front-end too, so the idea and the thing you actually
              use don&apos;t drift apart. ✨
            </p>

            {/* polaroid placeholder */}
            <figure
              className="mx-auto w-[170px] rounded-sm bg-white p-2 pb-6 shadow-md"
              style={{ transform: "rotate(3deg)" }}
            >
              <div className="flex aspect-[4/5] items-center justify-center bg-neutral-100 text-center text-xs text-neutral-400">
                add a photo
              </div>
              <figcaption
                className="mt-2 text-center text-base text-neutral-500"
                style={{ fontFamily: CAVEAT }}
              >
                me, probably debugging
              </figcaption>
            </figure>
          </div>

          {/* Skill tags */}
          <div className="mt-8 flex flex-wrap gap-3">
            {TAGS.map((t) => (
              <span
                key={t.label}
                className="inline-flex items-center gap-2 rounded-[4px] px-3 py-1.5 text-sm font-bold text-white shadow-sm"
                style={{ background: t.bg }}
              >
                {t.label} <span aria-hidden>{t.emoji}</span>
              </span>
            ))}
          </div>
        </section>

        {/* Projects */}
        <section className="mt-20">
          <div className="flex justify-center">
            <span className="rounded-md border border-neutral-300 bg-white px-3 py-1 text-sm font-semibold">
              things I made
            </span>
          </div>

          <div className="mt-8 space-y-6">
            {caseStudies.map((cs, i) => {
              const dark = i % 2 === 0;
              return (
                <Link
                  key={cs.slug}
                  href={cs.href}
                  className="group block overflow-hidden rounded-xl transition-transform hover:-translate-y-1"
                  style={{
                    background: dark ? "#141414" : "#facc15",
                    color: dark ? "#ffffff" : "#141414",
                    clipPath:
                      "polygon(0 0, 100% 0, 100% 82%, 94% 100%, 0 100%)",
                  }}
                >
                  <div className="grid gap-4 p-6 sm:grid-cols-[1fr_150px] sm:items-center">
                    <div>
                      <p
                        className={`${pixel.className} text-[9px] ${
                          dark ? "text-white/50" : "text-black/50"
                        }`}
                      >
                        {String(i + 1).padStart(2, "0")} · {cs.year}
                      </p>
                      <h3 className="mt-2 text-2xl font-bold tracking-tight">
                        {cs.shortName ?? cs.title}
                      </h3>
                      <p
                        className={`mt-2 text-sm leading-relaxed ${
                          dark ? "text-white/70" : "text-black/70"
                        }`}
                      >
                        {cs.summary}
                      </p>
                      <span className="mt-4 inline-block text-xs font-semibold uppercase tracking-[0.12em] underline underline-offset-4">
                        View project →
                      </span>
                    </div>
                    {cs.cover && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cs.cover}
                        alt=""
                        className="h-full w-full rounded-md border border-black/10 object-cover"
                        style={{ transform: "rotate(-2deg)" }}
                      />
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <p
          className="mt-16 text-center text-lg text-neutral-400"
          style={{ fontFamily: CAVEAT }}
        >
          that&apos;s the scrapbook. say hi ✌️
        </p>
      </div>
    </div>
  );
}
