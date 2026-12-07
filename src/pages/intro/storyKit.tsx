import type { CSSProperties, ReactNode } from "react";
import { cn } from "@repo/ui/lib/utils";
import { useCountUp } from "@/shared/hooks/useCountUp";
import { HEALTH_LABELS, SeverityIcon, severityOf } from "@/shared/ui";
import type { HealthTone } from "@/shared/ui";

/** Health tone → text colour of its dot. */
export const TONE_TEXT: Record<HealthTone, string> = {
  conform: "text-conform-border",
  uncertain: "text-uncertain-border",
  nonconform: "text-nonconform-border",
};

/** Health tone → background (bars, glows). */
export const TONE_BG: Record<HealthTone, string> = {
  conform: "bg-conform-border",
  uncertain: "bg-uncertain-border",
  nonconform: "bg-nonconform-border",
};

/** Delays a story animation by `ms`. */
export const delayStyle = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

/** Small uppercase heading of a slide. */
export const Eyebrow = ({ children }: { children: ReactNode }) => (
  <span className="animate-story-rise text-base font-bold tracking-wide text-primary uppercase">{children}</span>
);

/** A large number counting up, with its label. */
export const CountStat = ({ value, label, delay }: { value: number; label: string; delay: number }) => {
  const count = useCountUp(value, delay, 1100);
  return (
    <div className="flex animate-story-rise flex-col gap-1" style={delayStyle(delay)}>
      <span className="font-heading text-7xl leading-none font-semibold text-foreground-strong tabular-nums sm:text-8xl">
        {count}
      </span>
      <span className="text-lg font-bold text-foreground">{label}</span>
    </div>
  );
};

/** One growing bar per outcome, in its health tone. */
export const ToneBars = ({ tones, delay }: { tones: HealthTone[]; delay: number }) => (
  <span className="flex w-full max-w-xl gap-1.5" aria-hidden="true">
    {tones.map((tone, index) => (
      <span
        key={index}
        className={cn("h-3 flex-1 origin-left animate-story-grow rounded-full", TONE_BG[tone])}
        style={delayStyle(delay + index * 140)}
      />
    ))}
  </span>
);

/** An outcome and its health status. */
export const OutcomeLine = ({ name, tone, delay }: { name: string; tone: HealthTone; delay: number }) => (
  <li
    className="flex animate-story-rise items-center justify-between gap-4 border-b border-border py-2 last:border-b-0"
    style={delayStyle(delay)}
  >
    <span className="truncate text-base font-bold text-foreground-strong">{name}</span>
    <span className="flex shrink-0 items-center gap-2 text-sm font-bold text-foreground-strong">
      <span className={TONE_TEXT[tone]}>●</span>
      {HEALTH_LABELS[tone]}
    </span>
  </li>
);

/** A quote revealed word by word. */
export const WordByWord = ({ text, delay }: { text: string; delay: number }) => (
  <blockquote className="max-w-3xl text-lg leading-relaxed font-medium text-foreground-strong">
    {text.split(" ").map((word, index) => (
      <span key={index} className="inline-block animate-story-word" style={delayStyle(delay + index * 35)}>
        {word}{" "}
      </span>
    ))}
  </blockquote>
);

/** A numbered priority issue: severity, title and what it blocks. */
export const PriorityItem = ({
  n,
  title,
  why,
  g,
  delay,
}: {
  n: number;
  title: string;
  why: string;
  g: number;
  delay: number;
}) => (
  <li
    className="grid animate-story-slide grid-cols-[3rem_minmax(0,1fr)] gap-4 rounded-xl bg-card px-5 py-4 ring-1 ring-border"
    style={delayStyle(delay)}
  >
    <span className="font-heading text-4xl leading-none font-semibold text-foreground tabular-nums">{n}</span>
    <span className="flex flex-col gap-1.5">
      <span className="flex items-center gap-1.5 text-sm font-bold text-foreground">
        <SeverityIcon tone={severityOf(g).tone} />
        {severityOf(g).label}
      </span>
      <span className="text-lg font-bold text-foreground-strong">{title}</span>
      <span className="text-base font-medium text-foreground">{why}</span>
    </span>
  </li>
);

export type TimelineStop = { name: string; date: string };

const TimelineStopMark = ({ stop, at, delay }: { stop: TimelineStop; at: number; delay: number }) => (
  <div
    className="absolute top-0 flex -translate-x-1/2 animate-story-pop flex-col items-center gap-2 text-center"
    style={{ left: `${at}%`, ...delayStyle(delay) }}
  >
    <span className="flex size-7 items-center justify-center">
      <span className="size-4 rounded-full border-2 border-primary bg-background" />
    </span>
    <span className="flex flex-col whitespace-nowrap">
      <span className="text-sm font-bold text-foreground-strong">{stop.name}</span>
      <span className="text-sm font-medium text-foreground">{stop.date}</span>
    </span>
  </div>
);

/** A short horizontal timeline drawn from left to right. */
export const MiniTimeline = ({ stops, delay }: { stops: TimelineStop[]; delay: number }) => (
  <div className="relative mx-16 h-20">
    <span className="absolute top-3.5 right-0 left-0 h-0.5 rounded-full bg-border" />
    <span
      className="absolute top-3.5 right-0 left-0 h-0.5 origin-left animate-story-grow rounded-full bg-primary"
      style={delayStyle(delay)}
    />
    {stops.map((stop, index) => (
      <TimelineStopMark
        key={stop.name}
        stop={stop}
        at={(index / (stops.length - 1)) * 100}
        delay={delay + 300 + index * 450}
      />
    ))}
  </div>
);
