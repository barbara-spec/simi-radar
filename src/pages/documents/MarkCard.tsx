import { findingById, observationLabel, issueById, OBS_TOKEN, ruleById, type Observation } from "@/shared/data";
import { severityOf } from "@/shared/severity";
import { SeverityIcon } from "@/shared/ui";

/** Reasoning text without its chips: `{{obs:…}}` becomes the observation's short label, `[A]` its letter. */
export const plainReasoning = (text: string, issueId: string) =>
  text
    .replace(new RegExp(OBS_TOKEN.source, "g"), (_, id: string) => {
      const obs = issueById[issueId]?.docs.find((o) => o.id === id);
      return obs ? observationLabel(obs) : "";
    })
    .replace(/\[([A-Z]{1,2})\]/g, "$1");

/** Card shown on hovering a frame: risk level, rule, the evaluation's text, the observation. */
export const MarkCard = ({ mark, issueId }: { mark: Observation; issueId: string }) => {
  const finding = findingById[mark.finding];
  const rule = ruleById[mark.rule];
  const severity = severityOf(finding?.g ?? issueById[issueId]?.g ?? 1);
  const evaluation = finding ? plainReasoning(finding.inDocuments ?? finding.found, issueId) : "";
  return (
    <span className="flex flex-col gap-2 text-left">
      <span className="flex items-start gap-2">
        <SeverityIcon tone={severity.tone} className="mt-px size-4 shrink-0" aria-label={severity.label} />
        <span className="text-sm font-bold text-foreground-strong">{rule?.t ?? finding?.title}</span>
      </span>
      {evaluation ? <span className="line-clamp-5 text-xs leading-relaxed font-medium text-foreground-strong">{evaluation}</span> : null}
      {mark.note || mark.quote ? (
        <span className="flex flex-col gap-1 border-t border-border-subtle pt-2">
          <span className="text-xs font-bold text-foreground-strong">Observation {mark.letter}</span>
          {mark.note ? <span className="line-clamp-4 text-xs leading-relaxed font-medium text-foreground">{mark.note}</span> : null}
          {mark.quote ? (
            <span className="line-clamp-3 border-l-2 border-border-strong pl-2 text-xs font-medium text-foreground-strong italic">
              « {mark.quote} »
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
};
