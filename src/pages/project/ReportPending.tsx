import { FileSearch } from "lucide-react";
import { DATES, reportById, useProject } from "@/shared/data";
import { isSent, useStore } from "@/shared/store";
import { EmptyState, formatDay } from "@/shared/ui";
import { REPORT_LABELS, isDated, lowerFirst } from "@/pages/project/reviewTrack";

/** « Rien pour l'instant : déposez vos documents avant le 10 févr. » (no date while it is to be confirmed). */
const uploadBy = (due: string) =>
  `Rien pour l'instant : déposez vos documents${isDated(due) ? ` avant le ${due}` : ""}`;

export type PendingTab = "issues" | "documents";

/** « Nothing yet » state of a tab before its report exists. */
export const ReportPending = (_: { what: PendingTab }) => {
  const project = useProject();
  const { state } = useStore();
  const title =
    project.state === "analysis" || (project.state === "new" && isSent(state, project.id))
      ? `Votre ${lowerFirst(REPORT_LABELS.first)} est en cours`
      : project.state === "new"
        ? uploadBy(DATES.documentsDue)
        : isSent(state, project.id)
          ? `Votre ${lowerFirst(REPORT_LABELS.second)} sera publiée le ${formatDay(reportById.second.date)}`
          : uploadBy(formatDay(reportById.second.documentsDue ?? ""));
  return <EmptyState icon={<FileSearch />} title={title} />;
};

/** True when the selected report has no result yet (before the first report, or the second review). */
export const useReportPending = (): boolean => {
  const { state: projectState } = useProject();
  const { state } = useStore();
  return projectState === "new" || projectState === "analysis" || state.report === "second";
};
