import { ShieldCheck } from "lucide-react";
import { DATES, outcomes, publishedProject, rules } from "@/shared/data";
import { CountStat, Eyebrow, delayStyle } from "./storyKit";

/** Slide 1: what Rachid checked. */
export const WhatWeCheckedSlide = () => (
  <div className="flex flex-col gap-10">
    <Eyebrow>{publishedProject.name}</Eyebrow>
    <h1
      className="animate-story-rise font-heading text-2xl font-semibold text-foreground-strong"
      style={delayStyle(150)}
    >
      Rachid a examiné votre projet.
    </h1>
    <div className="grid grid-cols-3 gap-6">
      <CountStat value={rules.length} label="règles analysées" delay={400} />
      <CountStat value={DATES.documentsReceived} label="documents lus" delay={800} />
      <CountStat value={outcomes.length} label="enjeux protégés" delay={1200} />
    </div>
    <ul className="flex flex-wrap gap-2.5">
      {outcomes.map((outcome, index) => (
        <li
          key={outcome.id}
          className="flex animate-story-pop items-center gap-2 rounded-full bg-inset px-4 py-2 text-base font-bold text-foreground-strong ring-1 ring-border"
          style={delayStyle(1900 + index * 140)}
        >
          <ShieldCheck aria-hidden="true" className="size-4 text-primary" />
          {outcome.protects}
        </li>
      ))}
    </ul>
  </div>
);
