import { reportById, scenario, useProject } from "@/shared/data";
import { formatDay } from "@/shared/ui";
import { isSent, useStore, type ProjectState, type ReportId } from "@/shared/store";

export type StepStatus = "published" | "progress" | "waiting" | "planned";

/** One step of a project's action plan (review track, Home timeline). */
export type ReviewStep = {
  key: string;
  name: string;
  /** Display date (« 12 nov. », « févr. »). */
  date: string;
  /** ISO date the documents are due (start of the step). */
  start?: string;
  /** ISO date of the analysis. */
  end: string;
  status: StepStatus;
  report?: ReportId;
};

export const STEP_STATUS_LABELS: Record<StepStatus, string> = {
  published: "Publiée",
  progress: "En cours",
  waiting: "En attente des documents",
  planned: "Prévue",
};

/** Report names come from the data (« Analyse DCE », « Analyse des marchés »). */
export const REPORT_LABELS: Record<ReportId, string> = {
  get first() {
    return reportById.first.name;
  },
  get second() {
    return reportById.second.name;
  },
};

/** « Analyse DCE » → « analyse DCE », to set a report name inside a sentence. */
export const lowerFirst = (text: string): string => text.charAt(0).toLowerCase() + text.slice(1);

/** True for a real display date (« 15 févr. »), false for a placeholder (« date à confirmer »). */
export const isDated = (date: string): boolean => /\d/.test(date);

/** Documents window of the first analysis (before a report). */
export const FIRST_ANALYSIS_WINDOW = {
  start: "2026-11-06",
  end: "2026-11-12",
};

/** The illustrative last step of the active project's plan (« Analyse avant travaux » in May by default). */
const lastStep = (): ReviewStep => ({
  key: "tender",
  name: "Analyse avant travaux",
  date: "mai",
  start: "2027-05-01",
  end: "2027-05-15",
  ...scenario.lastStep,
  status: "planned",
});

/** The plan of a project in a given state; `sent` = documents of its current analysis sent (it is then in progress). */
export function reviewSteps(projectState: ProjectState, sent: boolean): ReviewStep[] {
  const second = reportById.second;
  const secondStep = (status: StepStatus, report?: ReportId): ReviewStep => ({
    key: "second",
    name: REPORT_LABELS.second,
    date: formatDay(second.date),
    start: second.documentsDue,
    end: second.date,
    status,
    report,
  });
  return projectState === "new" || projectState === "analysis"
    ? // Client test: no dates are known yet.
      ([
        {
          key: "first",
          name: REPORT_LABELS.first,
          date: formatDay(FIRST_ANALYSIS_WINDOW.end),
          ...FIRST_ANALYSIS_WINDOW,
          status: projectState === "new" && !sent ? "waiting" : "progress",
          report: "first",
        },
        secondStep("planned"),
        lastStep(),
      ] as ReviewStep[]).map((step) => ({ ...step, date: "Date à confirmer" }))
    : [
        {
          key: "first",
          name: REPORT_LABELS.first,
          date: formatDay(reportById.first.date),
          start: FIRST_ANALYSIS_WINDOW.start,
          end: reportById.first.date,
          status: "published",
          report: "first",
        },
        secondStep(sent ? "progress" : "waiting", "second"),
        lastStep(),
      ];
}

/** True when the report has a published result. */
export const isPublishedReport = (report: ReportId): boolean => reportById[report].status === "published";

/** The current project's plan. */
export function useReviewSteps(): ReviewStep[] {
  const { state } = useStore();
  const project = useProject();
  return reviewSteps(project.state, isSent(state, project.id));
}
