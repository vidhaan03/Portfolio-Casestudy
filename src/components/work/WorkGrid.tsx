import Link from "next/link";
import { caseStudies } from "@/content/case-studies";

/** Flip to false to show placeholders instead of the cover thumbnails. */
const SHOW_COVERS = true;

/**
 * Two-column work grid: a large cover image on top, then a compact meta row
 * (name · category · category) and a bold descriptive title beneath — the
 * editorial case-study card layout.
 */
export function WorkGrid() {
  if (caseStudies.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-800 p-12 text-center text-neutral-500">
        <p className="text-sm">No case studies yet.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2">
      {caseStudies.map((cs) => {
        const accent = cs.accent ?? "#404040";
        const meta = [
          cs.shortName ?? cs.title,
          ...(cs.tags ?? []).slice(0, 2),
        ];
        return (
          <Link key={cs.slug} href={cs.href} className="group block">
            {/* Cover */}
            <div
              className="relative aspect-[16/9] overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800"
              style={{ backgroundColor: accent }}
            >
              {SHOW_COVERS && cs.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cs.cover}
                  alt={`${cs.shortName ?? cs.title} preview`}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                />
              ) : (
                <div className="absolute inset-0 grid place-items-center px-6 text-center text-sm font-medium text-white/80">
                  Thumbnail coming soon
                </div>
              )}
              {cs.wip && (
                <span className="absolute right-3 top-3 rounded-full border border-amber-300 bg-amber-50/95 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-amber-700 backdrop-blur dark:border-amber-500/30 dark:bg-amber-500/20 dark:text-amber-200">
                  WIP
                </span>
              )}
            </div>

            {/* Meta row */}
            <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-neutral-500 dark:text-neutral-400">
              {meta.map((m, i) => (
                <span key={i}>{m}</span>
              ))}
            </div>

            {/* Title */}
            <h3 className="mt-1.5 max-w-[34ch] text-base font-semibold leading-snug tracking-tight text-neutral-900 transition-opacity group-hover:opacity-70 dark:text-neutral-50 sm:text-lg">
              {cs.title}
            </h3>
          </Link>
        );
      })}
    </div>
  );
}
