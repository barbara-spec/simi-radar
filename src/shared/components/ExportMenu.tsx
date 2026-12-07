import { useState } from "react";
import { Download, FileText, Link2, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@repo/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu";
import { ReportExportDialog } from "@/pages/export/ReportExportDialog";

type ExportKey = "link" | "word" | "pdf";

/** Export a report: public link (copied) and Word are mocks (a toast); PDF opens « Exporter le rapport en PDF ». */
export const ExportMenu = ({
  what,
  label = "Exporter",
  disabled,
  trigger = "button",
  issueIds,
}: {
  /** What is exported, in the sentence « Export <what> » (« the first analysis »). */
  what: string;
  label?: string;
  disabled?: boolean;
  trigger?: "button" | "small";
  /** The risks to export as PDF; none = the whole report. */
  issueIds?: string[];
}) => {
  const [pdfDialog, setPdfDialog] = useState(false);
  const options = [
    {
      key: "link",
      label: "Lien public",
      hint: `Toute personne disposant du lien peut lire ${what}`,
      icon: Link2,
    },
    {
      key: "word",
      label: "Word",
      hint: "Fichier .docx modifiable",
      icon: FileText,
    },
    {
      key: "pdf",
      label: "PDF",
      hint: "Prêt à envoyer ou à imprimer",
      icon: Download,
    },
  ] as const satisfies readonly {
    key: ExportKey;
    label: string;
    hint: string;
    icon: typeof Download;
  }[];

  const exportAs = (key: ExportKey) => {
    if (key === "link") {
      navigator.clipboard?.writeText(window.location.origin).catch(() => {});
      toast.success("Lien public copié");
    } else if (key === "pdf") {
      setPdfDialog(true);
    } else {
      toast.success("Export Word lancé");
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size={trigger === "small" ? "sm" : "lg"}
            disabled={disabled}
          >
            {trigger === "small" && label !== "Exporter" ? (
              <Download aria-hidden="true" />
            ) : null}
            {label}
            <ChevronDown aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto min-w-72">
          <DropdownMenuLabel>Exporter {what}</DropdownMenuLabel>
          {options.map((option) => (
            <DropdownMenuItem
              key={option.key}
              onSelect={() => exportAs(option.key)}
              className="items-start"
            >
              <option.icon aria-hidden="true" className="mt-0.5" />
              <span className="flex flex-col">
                <span className="font-medium">{option.label}</span>
                <span className="text-xs font-medium text-foreground">
                  {option.hint}
                </span>
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <ReportExportDialog
        open={pdfDialog}
        onOpenChange={setPdfDialog}
        issueIds={issueIds}
      />
    </>
  );
};
