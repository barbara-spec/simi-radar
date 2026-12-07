import { issues, outcomeById, reportById } from "@/shared/data";
import type { ReportId } from "@/shared/data";
import { formatDay, isCritical, isOpen } from "@/shared/ui";
import { Eyebrow, MiniTimeline, PriorityItem, delayStyle } from "./storyKit";

/** Report name inside a sentence: « Analyse des marchés » → « analyse des marchés ». */
const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** Slide 3: the three most critical open issues and the next steps. */
export const AttentionFirstSlide = ({ r: report }: { r: ReportId }) => {
  const priorities = issues
    .filter((issue) => isOpen(issue, report) && isCritical(issue.g))
    .sort((a, b) => +!!b.consequence - +!!a.consequence)
    .slice(0, 3);
  const second = reportById.second;

  return (
    <div className="flex flex-col gap-8">
      <Eyebrow>Ce qui demande votre attention en premier</Eyebrow>
      <ol className="flex flex-col gap-3">
        {priorities.map((issue, index) => (
          <PriorityItem
            key={issue.id}
            n={index + 1}
            title={issue.title}
            why={issue.consequence ?? outcomeById[issue.o].whyItMatters}
            g={issue.g}
            delay={250 + index * 350}
          />
        ))}
      </ol>
      <p className="animate-story-rise text-xl font-bold text-foreground-strong" style={delayStyle(1500)}>
        Tout peut être corrigé avant l'{lowerFirst(second.name)} si les corrections commencent cette semaine.
      </p>
      <MiniTimeline
        delay={1800}
        stops={[
          { name: "Aujourd'hui", date: "Lancer les corrections" },
          // The second review always has a due date for its documents.
          { name: "Documents mis à jour", date: `avant le ${formatDay(second.documentsDue!)}` },
          { name: second.name, date: formatDay(second.date) },
        ]}
      />
    </div>
  );
};
