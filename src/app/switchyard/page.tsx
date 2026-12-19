import type { Metadata } from "next";
import Image from "next/image";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Switchyard — a Mac app for Claude Code",
  description:
    "See every Claude Code agent, know which one needs you, and reach it in one click. Free download for Macs with Apple silicon.",
};

// Change these two with each release; the app's own updates read latest.json in the same folder.
const VERSION = "0.3.5";
const DOWNLOAD = `/switchyard/Switchyard-${VERSION}-mac-apple-silicon.zip`;

const FEATURES: { title: string; body: string }[] = [
  {
    title: "Everything that needs you, first",
    body: "Every chat, sub-agent and terminal in one window, sorted by what's waiting on you.",
  },
  {
    title: "Watch the work live",
    body: "Files update beside the chat as Claude edits them, and changes read like a pull request.",
  },
  {
    title: "Worktrees without the commands",
    body: "Start a chat in its own worktree, see what changed in each, and clean up when you're done.",
  },
  {
    title: "Normal chats, too",
    body: "Projects, files and images, web search, and artifacts like pages and diagrams.",
  },
];

const STEPS = [
  <>
    Download the zip and open it, then drag <b>Switchyard</b> into <b>Applications</b>.
  </>,
  <>
    Open it. macOS says it can&apos;t check the app, because it isn&apos;t from an Apple-registered developer. Click{" "}
    <b>Done</b>.
  </>,
  <>
    Go to <b>System Settings → Privacy &amp; Security</b>, scroll down and click <b>Open Anyway</b> next to
    Switchyard.
  </>,
  <>After that it opens like any other app, and updates itself when a new version is out.</>,
];

export default function SwitchyardPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 pt-16 pb-24">
      <Reveal>
        <Image
          src="/switchyard/icon.png"
          alt=""
          width={72}
          height={72}
          className="rounded-[18px] ring-1 ring-black/5 dark:ring-white/10"
        />
        <p className="mt-8 text-xs uppercase tracking-[0.18em] text-neutral-500 mb-5 font-medium">
          A Mac app for Claude Code
        </p>
        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05] text-neutral-900 dark:text-neutral-50">
          Switchyard.{" "}
          <span className="text-neutral-400 dark:text-neutral-500">Every agent, one window.</span>
        </h1>
        <p className="mt-8 text-lg sm:text-xl text-neutral-600 dark:text-neutral-400 leading-relaxed">
          See every Claude Code agent, know which one needs you, and reach it in one click. Chats, sessions,
          terminals, worktrees and reviews, running Claude Code on your own Mac.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a
            href={DOWNLOAD}
            download
            className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-6 py-3 text-base font-medium text-white transition-opacity hover:opacity-85 dark:bg-neutral-50 dark:text-neutral-900"
          >
            Download for Mac
          </a>
          <span className="text-sm text-neutral-500">
            Version {VERSION} · Apple silicon · 8 MB
          </span>
        </div>
      </Reveal>

      <Reveal delay={0.06}>
        <div className="mt-20 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <div key={f.title}>
              <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-50">{f.title}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400">{f.body}</p>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal delay={0.1}>
        <div className="mt-20">
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-5 font-medium">Install</p>
          <ol className="space-y-4">
            {STEPS.map((s, i) => (
              <li key={i} className="flex gap-4 text-[15px] leading-relaxed text-neutral-700 dark:text-neutral-300">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-xs font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                  {i + 1}
                </span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>

      <Reveal delay={0.14}>
        <div className="mt-20">
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-500 mb-5 font-medium">What you need</p>
          <ul className="space-y-2 text-[15px] leading-relaxed text-neutral-700 dark:text-neutral-300">
            <li>A Mac with Apple silicon (M1 or later)</li>
            <li>A paid Claude plan (Pro, Max, Team or Enterprise) or a Claude Console account</li>
            <li>Claude Code. If it isn&apos;t installed, Switchyard offers to install it the first time it opens.</li>
          </ul>
          <p className="mt-10 text-sm leading-relaxed text-neutral-500">
            Switchyard uses your own Claude account and never sees your password. It&apos;s an independent project,
            not made by or affiliated with Anthropic.
          </p>
        </div>
      </Reveal>
    </div>
  );
}
