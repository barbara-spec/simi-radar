import { Fragment, createContext, use, type ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@repo/ui/components/tooltip";
import { OBS_TOKEN, observationLabel, pageSrc, pages, type Issue, type Observation } from "@/shared/data";
import { IssuePin } from "@/shared/ui";
import { ObservationCrop } from "@/pages/issue/parts/ObservationCrop";

/** Opens an observation full screen by its index in the issue (provided by `EvidenceProvider`). */
export const ObservationOpenerContext = createContext<((index: number) => void) | null>(null);

/** A tiny square thumbnail zoomed on the observation, without its frame. */
const ObservationThumb = ({ e: obs }: { e: Observation }) => {
  const zoom = Math.min(4, Math.max(1, 60 / Math.max(obs.w, obs.h)));
  const centerX = obs.x + obs.w / 2;
  const centerY = obs.y + obs.h / 2;
  return (
    <span className="relative block size-full overflow-hidden bg-card">
      <img
        src={pageSrc(obs.k)}
        alt=""
        draggable={false}
        className="absolute top-1/2 block max-w-none"
        style={{ width: `${zoom * 100}%`, left: `${50 - centerX * zoom}%`, transform: `translateY(-${centerY}%)` }}
      />
    </span>
  );
};

/** An observation quoted in a text (`{{obs:<id>}}`): a chip with a thumbnail, a preview on hover. */
const ObservationChip = ({ id, issue }: { id: string; issue: Issue }) => {
  const openObservation = use(ObservationOpenerContext);
  const index = issue.docs.findIndex((obs) => obs.id === id);
  const obs = issue.docs[index];
  if (!obs) return <span className="font-medium text-foreground">preuve supprimée</span>;
  const label = observationLabel(obs);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => openObservation?.(index)}
          disabled={!openObservation}
          aria-label={`Preuve ${obs.letter}, ${pages[obs.k]?.name ?? ""} ${pages[obs.k]?.page ?? ""} : ouvrir en plein écran`}
          className="mx-0.5 inline-flex h-[1.75em] cursor-pointer items-center gap-1 rounded-md bg-inset py-0.5 pr-1.5 pl-0.5 align-[-0.45em] text-[0.8em] leading-none font-bold whitespace-nowrap text-foreground-strong ring-1 ring-border-subtle transition-colors hover:bg-accent hover:ring-border-strong disabled:cursor-default"
        >
          <span className="block aspect-square h-full overflow-hidden rounded-sm ring-1 ring-border-subtle">
            <ObservationThumb e={obs} />
          </span>
          {label}
        </button>
      </TooltipTrigger>
      <TooltipContent className="flex w-64 flex-col items-stretch gap-2 p-2">
        <span className="relative block h-36 w-full overflow-hidden rounded-sm bg-card ring-1 ring-border-subtle">
          <ObservationCrop e={obs} issue={issue} />
        </span>
        <span className="text-xs font-bold text-foreground-strong">
          {pages[obs.k]?.name} · {pages[obs.k]?.page}
        </span>
      </TooltipContent>
    </Tooltip>
  );
};

/** Freeda's reasoning text: `{{obs:<id>}}` tokens become observation chips, `[A]` letters become pins. */
export const ReasoningText = ({ text, issue, fixed }: { text: string; issue: Issue; fixed?: boolean }) => {
  const parts = text.split(new RegExp(`(${OBS_TOKEN.source}|\\[[A-Z]{1,2}\\])`, "g"));
  const nodes: ReactNode[] = [];
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part === undefined) continue;
    const token = part.match(/^\{\{obs:([^}\s]+)\}\}$/);
    const letter = part.match(/^\[([A-Z]{1,2})\]$/);
    if (token) {
      nodes.push(<ObservationChip key={i} id={token[1]} issue={issue} />);
      // Skip the token's inner capture group.
      i++;
    } else if (letter) {
      nodes.push(
        <IssuePin
          key={i}
          n={letter[1]}
          g={issue.g}
          fixed={fixed}
          className="mx-0.5 inline-flex h-4 min-w-4 align-[1px] text-[0.625rem] shadow-none"
        />,
      );
      i++;
    } else {
      nodes.push(<Fragment key={i}>{part}</Fragment>);
    }
  }
  return <>{nodes}</>;
};
