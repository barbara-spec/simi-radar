import { Link } from "@tanstack/react-router";
import { CircleCheck } from "lucide-react";
import { outcomeById, scenario } from "@/shared/data";
import { useStore } from "@/shared/store";
import { HealthBadge, outcomeHealth, RiskBreakdown, SectionTitle, SubTitle } from "@/shared/ui";

/** « What we protect »: one row per outcome (the whole row opens Issues flagged on that outcome), then the outcomes outside this analysis. */
export const WhatWeProtect = () => {
  const { state } = useStore();
  const rows = outcomeHealth(state);
  const outside = scenario.outcomesOutsideThisMilestone;

  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>Ce que nous protégeons</SectionTitle>
      <div className="overflow-hidden rounded-lg border border-border-subtle bg-card">
        <div className="grid grid-cols-[minmax(0,1fr)_9rem_22rem] gap-4 border-b border-border-subtle px-4 py-2.5 text-xs font-medium text-foreground">
          <span>Enjeu protégé</span>
          <span>Statut</span>
          <span>Risques ouverts</span>
        </div>
        <ul className="cascade">
          {rows.map((row) => {
            const outcome = outcomeById[row.id];
            return (
              <li key={row.id} className="border-b border-border-subtle last:border-b-0">
                <Link
                  to="/project/issues"
                  search={{ outcome: row.id }}
                  className="grid grid-cols-[minmax(0,1fr)_9rem_22rem] items-center gap-x-4 px-4 py-3.5 transition-colors hover:bg-accent"
                >
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="font-medium text-foreground-strong">{outcome.protects}</span>
                    <span className="text-xs font-medium text-foreground">{outcome.whyItMatters}</span>
                  </span>
                  <span>
                    <HealthBadge tone={row.tone} />
                  </span>
                  <span className="flex items-center gap-3 text-xs font-medium whitespace-nowrap text-foreground">
                    {row.openIssues ? (
                      <>
                        <span className="w-24 shrink-0">
                          <b className="text-sm font-bold text-foreground-strong tabular-nums">{row.openIssues}</b>{" "}
                          {row.openIssues === 1 ? "risque ouvert" : "risques ouverts"}
                        </span>
                        <RiskBreakdown counts={row.byRisk} className="flex-nowrap" />
                      </>
                    ) : (
                      <span>Aucun risque ouvert</span>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="mt-2 flex flex-col gap-2 px-1">
        <SubTitle>Hors de cette analyse</SubTitle>
        <ul className="flex flex-col gap-1.5 text-sm font-medium">
          {outside.verifiedEarlier.map(([name, detail]) => (
            <li key={name} className="flex flex-wrap items-center gap-2">
              <CircleCheck aria-hidden="true" className="size-4 text-muted-foreground" />
              <span className="font-medium text-foreground-strong">{name}</span>
              <span className="text-xs font-medium text-foreground">Sécurisé à une phase précédente · {detail}</span>
            </li>
          ))}
          {outside.notYetInScope.map(([name, detail]) => (
            <li key={name} className="flex flex-wrap items-center gap-2 text-foreground">
              <span className="flex size-4 items-center justify-center">
                <span className="size-2 rounded-full border border-neutral" />
              </span>
              <span className="font-medium">{name}</span>
              <span className="text-xs font-medium text-foreground">Pas encore couvert · {detail}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
