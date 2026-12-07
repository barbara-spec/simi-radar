import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { Reveal } from "@/shared/components/Reveal";
import { outcomes, rules } from "@/shared/data";
import { ItemTitle, plural, RuleDetail, SectionTitle } from "@/shared/ui";

/** « What Freeda will analyse »: one collapsed row per outcome, unfolding its rules. Several can be open; each rule shows its detail inline
 * (title, then « Why it matters », « Legal text », « Article »). */
export const WhatFreedaWillAnalyse = () => {
  const [open, setOpen] = useState<Set<string>>(new Set());
  const toggle = (id: string) =>
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <SectionTitle>Ce que Freeda va analyser</SectionTitle>
        <span className="text-sm font-medium text-foreground">{rules.length} règles, pour protéger :</span>
      </div>
      <div className="overflow-hidden rounded-lg border border-border-subtle bg-card">
        <ul className="flex flex-col px-4 py-2">
          {outcomes.map((outcome) => {
            const outcomeRules = rules.filter((rule) => rule.o === outcome.id);
            const isOpen = open.has(outcome.id);
            return (
              <li key={outcome.id} className="border-b border-border-subtle last:border-b-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggle(outcome.id)}
                  className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-2 rounded-md px-2 py-2.5 text-left transition-colors hover:bg-accent"
                >
                  <ChevronRight
                    aria-hidden="true"
                    className={cn("size-4 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-90")}
                  />
                  <span className="flex-1 text-base font-medium text-foreground-strong">{outcome.protects}</span>
                  <span className="shrink-0 text-sm font-medium text-foreground">
                    {plural(outcomeRules.length, "règle")}
                  </span>
                </button>
                <Reveal open={isOpen}>
                  <ul className="mb-3 ml-6 flex flex-col border-l border-border-subtle">
                    {outcomeRules.map((rule) => (
                      <li
                        key={rule.id}
                        className="flex flex-col gap-3 border-b border-border-subtle py-4 pr-2 pl-4 last:border-b-0"
                      >
                        <ItemTitle>{rule.t}</ItemTitle>
                        <RuleDetail rule={rule} />
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};
