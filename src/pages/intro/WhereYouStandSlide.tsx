import { expert, outcomeById } from "@/shared/data";
import type { ReportId } from "@/shared/data";
import { useCountUp } from "@/shared/hooks/useCountUp";
import { useStore } from "@/shared/store";
import { ExpertByline, HEALTH_LABELS, outcomeHealth, plural, projectHealth } from "@/shared/ui";
import { Eyebrow, OutcomeLine, TONE_TEXT, ToneBars, WordByWord, delayStyle } from "./storyKit";

/** Slide 2: outcomes at risk, the verdict, one line per outcome and Rachid's word. */
export const WhereYouStandSlide = ({ r: report }: { r: ReportId }) => {
  const { state } = useStore();
  const health = projectHealth(state, report);
  const atRiskCount = useCountUp(health.atRisk, 300, 900);
  const outcomeLines = outcomeHealth(state, report).sort(
    (a, b) => health.tones.indexOf(a.tone) - health.tones.indexOf(b.tone),
  );
  const word = expert.wordFirstReview;

  return (
    <div className="flex flex-col gap-7">
      <Eyebrow>Où vous en êtes</Eyebrow>
      <div className="flex flex-col gap-4">
        <span
          className="flex animate-story-rise items-baseline gap-4 font-heading text-foreground-strong"
          role="img"
          aria-label={`${plural(health.atRisk, "enjeu", "enjeux")} sur ${health.total} à risque`}
        >
          <span className="text-8xl leading-none font-semibold tabular-nums">{atRiskCount}</span>
          <span className="text-3xl font-semibold">
            {health.atRisk > 1 ? "enjeux" : "enjeu"} sur {health.total} à risque
          </span>
        </span>
        <ToneBars tones={health.tones} delay={600} />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <span
            className="animate-story-rise font-heading text-3xl font-semibold text-foreground-strong"
            style={delayStyle(1500)}
          >
            <span className={TONE_TEXT[health.tone]}>●</span> {HEALTH_LABELS[health.tone]}
          </span>
        </div>
      </div>
      <ul className="flex max-w-xl flex-col">
        {outcomeLines.map((outcome, index) => (
          <OutcomeLine
            key={outcome.id}
            name={outcomeById[outcome.id].protects}
            tone={outcome.tone}
            delay={1900 + index * 120}
          />
        ))}
      </ul>
      <figure className="flex flex-col gap-3">
        <WordByWord text={`« ${word} »`} delay={2700} />
        <figcaption className="animate-story-fade" style={delayStyle(3800)}>
          <ExpertByline />
        </figcaption>
      </figure>
    </div>
  );
};
