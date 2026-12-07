import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@repo/ui/components/button";
import { Checkbox } from "@repo/ui/components/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/dialog";
import {
  projectById,
  reportById,
  useProject,
  withProject,
} from "@/shared/data";
import { useStore } from "@/shared/store";
import { SubTitle } from "@/shared/ui";
import {
  ALL_SECTIONS,
  ISSUE_GROUPINGS,
  REPORT_CONTENTS,
  reportExportUrl,
  reportFileName,
  type IssueGrouping,
  type ReportContent,
} from "@/pages/export/reportOptions";

/** Waits this long for the report to lay out before giving up. */
const TIMEOUT_MS = 20000;

/**
 * « Exporter le rapport en PDF »: comments or not, risks only or rules and risks, how the risk pages are grouped, then
 * « Télécharger le PDF ». The Summary, the risk pages and the recap are always in; only open risks are exported.
 * The report is laid out at `/export/report` in a hidden iframe; once it says it is ready, its print dialog opens with
 * the file named « <project>_<analysis>_Freeda » (choose « Enregistrer au format PDF »).
 * `issueIds`: only these risks (the selection bar of Risques relevés). `projectId`: another project's report (Archives),
 * without changing the selected project.
 */
export const ReportExportDialog = ({
  open,
  onOpenChange,
  issueIds,
  projectId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  issueIds?: string[];
  projectId?: string;
}) => {
  const { state } = useStore();
  const selected = useProject();
  // Archives: another project's published report (its first analysis).
  const project = (projectId && projectById[projectId]) || selected;
  const report = projectId
    ? withProject(projectId, () => reportById.first)
    : (reportById[state.report] ?? reportById.first);
  const [comments, setComments] = useState(true);
  const [content, setContent] = useState<ReportContent>("rules");
  const [group, setGroup] = useState<IssueGrouping>("theme");
  const [busy, setBusy] = useState(false);
  const cleanup = useRef<() => void>(undefined);

  useEffect(() => () => cleanup.current?.(), []);

  // « Règles et risques » adds the scope page and the rules verified.
  const chosen = ALL_SECTIONS.filter(
    (key) => (key !== "sources" && key !== "rules") || content === "rules",
  ).filter((key) => key !== "comments" || comments);

  const download = () => {
    setBusy(true);
    const fileName = reportFileName(project.name, report.name);
    const iframe = document.createElement("iframe");
    iframe.title = "Rapport PDF";
    iframe.setAttribute("aria-hidden", "true");
    Object.assign(iframe.style, {
      position: "fixed",
      left: "-10000px",
      top: "0",
      width: "900px",
      height: "1200px",
      border: "0",
    });
    iframe.src = reportExportUrl({
      analysis: report.id,
      scope: "open",
      issues: issueIds?.length ? issueIds.join(",") : undefined,
      project: projectId,
      group,
      sections: chosen,
    });

    const finish = () => {
      window.removeEventListener("message", onMessage);
      window.clearTimeout(timer);
      window.setTimeout(() => iframe.remove(), 1000);
      cleanup.current = undefined;
      setBusy(false);
    };
    const onMessage = (event: MessageEvent) => {
      if (
        event.source !== iframe.contentWindow ||
        event.data?.type !== "radar-report-ready"
      )
        return;
      finish();
      const title = document.title;
      // The browser names the PDF after the document's title.
      document.title = fileName;
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      document.title = title;
      onOpenChange(false);
    };
    const timer = window.setTimeout(() => {
      finish();
      toast.error("Le PDF n'a pas pu être généré. Réessayez.");
    }, TIMEOUT_MS);
    window.addEventListener("message", onMessage);
    cleanup.current = finish;
    document.body.appendChild(iframe);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Exporter le rapport en PDF</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-5">
          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2.5">
              <SubTitle>Inclure</SubTitle>
            </legend>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-foreground-strong">
              <Checkbox
                checked={comments}
                onCheckedChange={(checked) => setComments(checked === true)}
              />
              Commentaires sur les risques
            </label>
          </fieldset>
          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2.5">
              <SubTitle>Contenu</SubTitle>
            </legend>
            {REPORT_CONTENTS.map(({ key, label }) => (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-foreground-strong"
              >
                <input
                  type="radio"
                  name="report-content"
                  value={key}
                  checked={content === key}
                  onChange={() => setContent(key)}
                  className="size-4 cursor-pointer accent-primary"
                />
                {label}
              </label>
            ))}
          </fieldset>
          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2.5">
              <SubTitle>Regrouper par</SubTitle>
            </legend>
            {ISSUE_GROUPINGS.map(({ key, label }) => (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-foreground-strong"
              >
                <input
                  type="radio"
                  name="report-group-by"
                  value={key}
                  checked={group === key}
                  onChange={() => setGroup(key)}
                  className="size-4 cursor-pointer accent-primary"
                />
                {label}
              </label>
            ))}
          </fieldset>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={busy}
          >
            Annuler
          </Button>
          <Button onClick={download} disabled={busy}>
            {busy ? (
              <Loader2 aria-hidden="true" className="animate-spin" />
            ) : null}
            {busy ? "Génération…" : "Télécharger le PDF"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
