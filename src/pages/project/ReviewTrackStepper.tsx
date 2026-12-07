import { useState } from "react";
import { CalendarCheck, CalendarPlus, Check } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@repo/ui/lib/utils";
import { useProject } from "@/shared/data";
import { useStore } from "@/shared/store";
import { IconButton } from "@/shared/ui";
import { STEP_STATUS_LABELS, useReviewSteps, type ReviewStep } from "@/pages/project/reviewTrack";

/** The project's action plan as a horizontal stepper; clicking a published step opens its report. */
export const ReviewTrack = () => {
  const { state, setReport } = useStore();
  const project = useProject();
  const steps = useReviewSteps();
  const beforeReport = project.state === "new" || project.state === "analysis";
  const selectedReport = beforeReport ? "first" : state.report;
  const firstUnpublished = steps.findIndex((step) => step.status !== "published");
  const current = firstUnpublished === -1 ? steps.length - 1 : firstUnpublished;

  return (
    <nav aria-label="Plan d'action" className="overflow-x-auto">
      <ol className="grid min-w-[40rem]" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((step, index) => {
          const report = step.report;
          return (
            <TrackStep
              key={step.key}
              step={step}
              first={index === 0}
              last={index === steps.length - 1}
              filledIn={index <= current}
              filledOut={index < current}
              selected={step.report === selectedReport}
              onOpen={report && !beforeReport && step.status !== "planned" ? () => setReport(report) : undefined}
            />
          );
        })}
      </ol>
    </nav>
  );
};

const TrackStep = ({
  step,
  first,
  last,
  filledIn,
  filledOut,
  selected,
  onOpen,
}: {
  step: ReviewStep;
  first: boolean;
  last: boolean;
  /** The line coming into the node is filled. */
  filledIn: boolean;
  /** The line leaving the node is filled. */
  filledOut: boolean;
  selected: boolean;
  onOpen?: () => void;
}) => {
  const [addedToCalendar, setAddedToCalendar] = useState(false);
  const upcoming = step.status !== "published";

  return (
    <li className="flex flex-col items-center">
      <div className="relative flex h-6 w-full items-center justify-center">
        {first ? null : (
          <span
            aria-hidden="true"
            className={cn(
              "absolute top-1/2 left-0 h-0.5 w-1/2 -translate-y-1/2",
              filledIn ? "bg-primary" : "bg-border",
            )}
          />
        )}
        {last ? null : (
          <span
            aria-hidden="true"
            className={cn(
              "absolute top-1/2 right-0 h-0.5 w-1/2 -translate-y-1/2",
              filledOut ? "bg-primary" : "bg-border",
            )}
          />
        )}
        <StepNode step={step} selected={selected} />
      </div>
      <div
        className={cn(
          "relative mt-2 flex max-w-full flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-center transition-colors",
          selected && "bg-primary-tint",
          onOpen && !selected && "hover:bg-inset",
        )}
      >
        {onOpen ? (
          <button
            type="button"
            onClick={onOpen}
            aria-current={selected ? "page" : undefined}
            className="cursor-pointer truncate text-sm font-bold text-foreground-strong after:absolute after:inset-0"
          >
            {step.name}
          </button>
        ) : (
          <span className="truncate text-sm font-bold text-foreground-strong">{step.name}</span>
        )}
        <span className="flex items-center gap-1 text-xs font-medium whitespace-nowrap text-foreground">
          {step.date} · {STEP_STATUS_LABELS[step.status]}
          {upcoming ? (
            <IconButton
              label={addedToCalendar ? "Ajouté à votre agenda" : "Ajouter à votre agenda"}
              icon={addedToCalendar ? <CalendarCheck /> : <CalendarPlus />}
              active={addedToCalendar}
              className="relative z-10 -my-1 size-6"
              onClick={() => {
                setAddedToCalendar(true);
                toast.success("Ajouté à votre agenda", { description: `${step.name} · ${step.date}` });
              }}
            />
          ) : null}
        </span>
      </div>
    </li>
  );
};

/** Published: filled with a check · planned: small empty ring · current: ring with a dot. */
const StepNode = ({ step, selected }: { step: ReviewStep; selected: boolean }) => {
  const halo = selected && "ring-4 ring-primary/15";
  return step.status === "published" ? (
    <span
      className={cn(
        "relative flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground",
        halo,
      )}
    >
      <Check aria-hidden="true" className="size-2.5" strokeWidth={3} />
    </span>
  ) : step.status === "planned" ? (
    <span className="relative size-3 rounded-full border-2 border-border-strong bg-card" />
  ) : (
    <span
      className={cn(
        "relative flex size-4 items-center justify-center rounded-full border-2 border-primary bg-card",
        halo,
      )}
    >
      <span className={cn("rounded-full bg-primary", step.status === "progress" ? "size-2" : "size-1")} />
    </span>
  );
};
