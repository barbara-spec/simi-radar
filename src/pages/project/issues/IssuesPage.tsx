import { useSearch } from "@tanstack/react-router";
import { ReportPending, useReportPending } from "@/pages/project/ReportPending";
import { IssuesFlagged } from "@/pages/project/issues/IssuesFlagged";

/** Tab « Issues flagged »: the empty state until a report exists. Entering or leaving `?rule=` starts the list afresh. */
export const IssuesPage = () => {
  const { rule } = useSearch({ from: "/project/issues" });
  return useReportPending() ? <ReportPending what="issues" /> : <IssuesFlagged key={rule ?? "all"} />;
};
