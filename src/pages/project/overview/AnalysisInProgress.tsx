import { outcomeById } from "@/shared/data";
import { ExpertByline, SectionTitle, TYPE } from "@/shared/ui";
import { REPORT_LABELS, lowerFirst } from "@/pages/project/reviewTrack";

/** Overview while Freeda analyses the first documents: a calm waiting state. */
export const AnalysisInProgress = () => (
  <div className="cascade flex flex-col gap-10">
    <section className="flex flex-col gap-4 rounded-lg border border-border-subtle bg-card p-6">
      <ExpertByline />
      <p className={TYPE.lead}>
        J'analyse vos documents. Votre {lowerFirst(REPORT_LABELS.first)} sera publiée ici : vous n'avez rien à faire d'ici là.
      </p>
    </section>
    <section className="flex flex-col gap-3">
      <SectionTitle>Ce que nous analysons</SectionTitle>
      <ul className="overflow-hidden rounded-lg border border-border-subtle bg-card">
        {Object.values(outcomeById).map((outcome) => (
          <li
            key={outcome.id}
            className="flex flex-col gap-0.5 border-b border-border-subtle px-4 py-3 last:border-b-0"
          >
            <span className="font-bold text-foreground-strong">{outcome.protects}</span>
            <span className="text-sm font-medium text-foreground">{outcome.whyItMatters}</span>
          </li>
        ))}
      </ul>
    </section>
  </div>
);
