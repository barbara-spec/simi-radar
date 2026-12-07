import { Link } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { expert, reportById } from "@/shared/data";
import { useStore } from "@/shared/store";
import { ExpertByline, formatDay, HealthVerdict, OutcomeToneBars, OutcomeToneList, projectHealth, TYPE } from "@/shared/ui";

/** Intro of the Overview: project status (outcomes at risk) + « Your expert's word ». */
export const ProjectStatusIntro = () => {
  const { state } = useStore();
  const health = projectHealth(state);
  const word = expert.wordFirstReview;
  const date = formatDay(reportById[state.report].date);

  return (
    <section className="grid gap-8 rounded-lg border border-border-subtle bg-card p-6 md:grid-cols-[13rem_1fr]">
      <div className="flex flex-col gap-3">
        <span className="text-sm font-medium text-foreground">État du projet</span>
        <HealthVerdict tone={health.tone} />
        <span className="flex items-baseline gap-2 text-foreground-strong">
          <span className="font-heading text-5xl leading-none font-semibold tabular-nums">{health.atRisk}</span>
          <span className="text-sm font-bold">sur {health.total} enjeux à risque</span>
        </span>
        <OutcomeToneBars tones={health.tones} />
        <OutcomeToneList status={health} />
      </div>
      <figure className="flex flex-col gap-4 border-border-subtle md:border-l md:pl-8">
        <span className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-foreground">
          Le mot de votre expert · {date}
          <Link
            to="/intro"
            search={{ report: "first" }}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Revoir la synthèse
          </Link>
        </span>
        <blockquote className={TYPE.lead}>{word}</blockquote>
        <figcaption className="mt-auto">
          <ExpertByline />
        </figcaption>
      </figure>
    </section>
  );
};
