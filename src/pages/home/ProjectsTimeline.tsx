import { Tooltip, TooltipContent, TooltipTrigger } from "@repo/ui/components/tooltip";
import { cn } from "@repo/ui/lib/utils";
import { PROJECT_STATE_LABELS, withProject, type Project } from "@/shared/data";
import { isSent, useStore } from "@/shared/store";
import { formatDay, TYPE } from "@/shared/ui";
import { STEP_STATUS_LABELS, reviewSteps, type ReviewStep, type StepStatus } from "@/pages/project/reviewTrack";

const RANGE_START = new Date("2026-11-01T00:00:00");
const RANGE_END = new Date("2027-06-01T00:00:00");
const RANGE_MS = RANGE_END.getTime() - RANGE_START.getTime();

/** Position of an ISO date on the timeline, in % of its width. */
const positionOf = (isoDate: string) =>
  ((new Date(`${isoDate}T12:00:00`).getTime() - RANGE_START.getTime()) / RANGE_MS) * 100;

const MONTHS = ["2026-11-01", "2026-12-01", "2027-01-01", "2027-02-01", "2027-06-01", "2027-04-01", "2027-05-01"];

/** Mondays shown as faint grid lines. */
const WEEKS = Array.from({ length: 30 }, (_, index) => {
  const day = new Date("2026-11-02T12:00:00");
  day.setDate(day.getDate() + index * 7);
  return day.toISOString().slice(0, 10);
});

/** « novembre 2026 » → « Novembre 2026 ». */
const upperFirst = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const TODAY = new Date().toISOString().slice(0, 10);

const BAR_STYLES: Record<StepStatus, string> = {
  published: "bg-primary",
  progress: "bg-primary/35 ring-1 ring-primary ring-inset",
  waiting: "bg-uncertain-bg ring-1 ring-uncertain ring-inset",
  planned: "bg-neutral/20 ring-1 ring-neutral ring-inset",
};

/** One step as a bar from the documents deadline to the analysis; the next step is labelled above it. */
const StepBar = ({ step, delay, next }: { step: ReviewStep; delay: number; next: boolean }) => {
  const left = positionOf(step.start ?? step.end);
  const width = Math.max(positionOf(step.end) - left, 1.2);
  return (
    <>
      {next ? (
        <span
          className="absolute top-1 animate-story-fade text-2xs font-bold whitespace-nowrap text-foreground-strong"
          style={{ left: `${left}%`, animationDelay: `${delay + 300}ms` }}
        >
          {step.name} · {step.date}
        </span>
      ) : null}
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className={cn(
              "absolute top-1/2 h-3.5 -translate-y-1/2 origin-left animate-grow-x rounded-full",
              BAR_STYLES[step.status],
            )}
            style={{ left: `${left}%`, width: `${width}%`, animationDelay: `${delay}ms` }}
          />
        </TooltipTrigger>
        <TooltipContent className="flex flex-col gap-0.5">
          <b className="font-bold">
            {step.name} · {step.date}
          </b>
          <span>{STEP_STATUS_LABELS[step.status]}</span>
          {step.start ? <span>Documents avant le {formatDay(step.start)}</span> : null}
        </TooltipContent>
      </Tooltip>
    </>
  );
};

/** Week and month lines, and today. */
const Grid = () => (
  <span aria-hidden="true" className="pointer-events-none absolute inset-0">
    {WEEKS.map((week) => (
      <span key={week} className="absolute inset-y-0 w-px bg-border-subtle/60" style={{ left: `${positionOf(week)}%` }} />
    ))}
    {MONTHS.map((month) => (
      <span key={month} className="absolute inset-y-0 w-px bg-border" style={{ left: `${positionOf(month)}%` }} />
    ))}
    {TODAY >= "2026-11-01" && TODAY < "2027-06-01" ? (
      <span className="absolute inset-y-0 w-0.5 bg-primary" style={{ left: `${positionOf(TODAY)}%` }} />
    ) : null}
  </span>
);

/** Home « Timeline » view: each project's plan on a Nov–Feb calendar, by rollout. */
export const ProjectsTimeline = ({
  groups,
  onOpen,
}: {
  groups: [rollout: string, projects: Project[]][];
  onOpen: (project: Project) => void;
}) => {
  const { state } = useStore();
  const todayInRange = TODAY >= "2026-11-01" && TODAY < "2027-06-01";
  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-sm">
        <div className="min-w-[52rem]">
          <div className="grid grid-cols-[16rem_minmax(0,1fr)] border-b border-border">
            <span className="px-4 py-2.5 text-xs font-medium text-foreground">Projet</span>
            <span className="relative h-10">
              {MONTHS.map((month) => (
                <span
                  key={month}
                  className="absolute top-2.5 pl-2 text-xs font-bold text-foreground-strong"
                  style={{ left: `${positionOf(month)}%` }}
                >
                  {upperFirst(
                    new Date(`${month}T12:00:00`).toLocaleDateString("fr-FR", {
                      month: "long",
                      year: month.endsWith("-01-01") || month === MONTHS[0] ? "numeric" : undefined,
                    }),
                  )}
                </span>
              ))}
              {todayInRange ? (
                <span
                  className="absolute bottom-0 -translate-x-1/2 rounded-t-md bg-primary px-1.5 py-0.5 text-2xs font-bold text-primary-foreground"
                  style={{ left: `${positionOf(TODAY)}%` }}
                >
                  Aujourd'hui
                </span>
              ) : null}
            </span>
          </div>
          {groups.map(([rollout, rolloutProjects]) => (
            <section key={rollout} aria-label={rollout}>
              <div className="grid grid-cols-[16rem_minmax(0,1fr)] border-b border-border bg-secondary">
                <span className={cn("px-4 py-2", TYPE.item)}>{rollout}</span>
                <span className="relative">
                  <Grid />
                </span>
              </div>
              <ul className="cascade">
                {rolloutProjects.map((project) => {
                  const steps = withProject(project.id, () => reviewSteps(project.state, isSent(state, project.id)));
                  const next = steps.find((step) => step.status !== "published");
                  return (
                    <li
                      key={project.id}
                      onClick={() => onOpen(project)}
                      className="group grid cursor-pointer grid-cols-[16rem_minmax(0,1fr)] border-b border-border-subtle transition-colors last:border-b-0 hover:bg-accent"
                    >
                      <span className="flex min-w-0 flex-col gap-0.5 px-4 py-3">
                        <span className="truncate text-sm font-medium text-foreground-strong group-hover:underline">
                          {project.name}
                        </span>
                        <span className="truncate text-xs font-medium text-foreground">
                          {next ? `Prochaine étape : ${next.name} · ${next.date}` : PROJECT_STATE_LABELS[project.state]}
                        </span>
                      </span>
                      <span className="relative min-h-16">
                        <Grid />
                        {steps.map((step, index) => (
                          <StepBar key={step.key} step={step} delay={index * 90} next={step === next} />
                        ))}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 px-1 text-xs font-medium text-foreground-strong">
        {(Object.keys(BAR_STYLES) as StepStatus[]).map((status) => (
          <li key={status} className="flex items-center gap-2">
            <span className={cn("h-2.5 w-6 rounded-full", BAR_STYLES[status])} />
            {STEP_STATUS_LABELS[status]}
          </li>
        ))}
        <li className="flex items-center gap-2">
          <span className="h-3 w-0.5 bg-primary" />
          Aujourd'hui
        </li>
        <li className="text-foreground">Chaque barre va de la date limite des documents à l'analyse.</li>
      </ul>
    </div>
  );
};
