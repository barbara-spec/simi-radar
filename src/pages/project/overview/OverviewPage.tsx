import { useProject } from "@/shared/data";
import { useStore } from "@/shared/store";
import { UploadPage } from "@/pages/project/upload/UploadPage";
import { AnalysisInProgress } from "./AnalysisInProgress";
import { ReportOverview } from "./ReportOverview";

/** Overview tab: the upload page while documents are expected, the waiting state, or the report. */
export const OverviewPage = () => {
  const { state } = useStore();
  const project = useProject();
  if (project.state === "new") return <UploadPage first />;
  if (project.state === "analysis") return <AnalysisInProgress />;
  return state.report === "second" ? <UploadPage /> : <ReportOverview />;
};
