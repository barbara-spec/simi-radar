import type { CSSProperties } from "react";
import { cn } from "@repo/ui/lib/utils";
import { pageSrc, pages, type Issue, type Observation } from "@/shared/data";
import { IssuePin, severityStyle } from "@/shared/ui";

/** The observation's text: the expert's note, else the quoted words. */
export const observationText = (obs: Pick<Observation, "note" | "quote">) => obs.note ?? (obs.quote ? `« ${obs.quote} »` : "");

/** A document page with the observation framed in its severity style (and its letter pin). */
export const ObservationImage = ({
  e: obs,
  issue,
  className,
  imgClassName,
  imgStyle,
  thick,
}: {
  e: Observation;
  issue: Pick<Issue, "g">;
  className?: string;
  imgClassName?: string;
  imgStyle?: CSSProperties;
  thick?: boolean;
}) => (
  <span className={cn("relative inline-block", className)}>
    <img src={pageSrc(obs.k)} alt={pages[obs.k]?.name ?? ""} className={cn("block", imgClassName)} style={imgStyle} draggable={false} />
    <span
      aria-hidden="true"
      className={cn("absolute rounded-xs", severityStyle(issue.g).frame, thick ? "border-[3px]" : "border-2")}
      style={{ left: `${obs.x}%`, top: `${obs.y}%`, width: `${obs.w}%`, height: `${obs.h}%` }}
    >
      {obs.letter ? <IssuePin n={obs.letter} g={issue.g} className="absolute -top-2.5 -left-2.5" /> : null}
    </span>
  </span>
);

/** The page zoomed on the observation, inside a `relative overflow-hidden` box. */
export const ObservationCrop = ({ e: obs, issue }: { e: Observation; issue: Pick<Issue, "g"> }) => {
  const zoom = Math.min(4, Math.max(1, 50 / obs.w));
  const centerX = obs.x + obs.w / 2;
  const centerY = obs.y + obs.h / 2;
  const left = Math.min(0, Math.max(100 - zoom * 100, 50 - centerX * zoom));
  return (
    <span
      className="absolute top-1/2 block"
      style={{ width: `${zoom * 100}%`, left: `${left}%`, transform: `translateY(-${centerY}%)` }}
    >
      <ObservationImage e={obs} issue={issue} imgClassName="w-full" className="w-full" />
    </span>
  );
};
