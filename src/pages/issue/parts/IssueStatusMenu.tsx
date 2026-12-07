import { useState } from "react";
import { toast } from "sonner";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { Button } from "@repo/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu";
import type { Issue } from "@/shared/data";
import { useStore, type IssueStatus, type IssueStatusKey } from "@/shared/store";
import { displayDay, displayWho, hasShareLink, issueStatusOf, PROGRESS_LABELS, StatusIcon, TYPE } from "@/shared/ui";

/** Status pill colours: Open grey, Shared purple, Fixed blue, Resolved green. */
export const STATUS_TONES: Record<IssueStatusKey, string> = {
  open: "bg-inset text-foreground-strong",
  shared: "bg-shared-bg text-shared",
  fixed: "bg-fixed-bg text-fixed",
  resolved: "bg-conform-bg text-conform-fg",
};

/** « Corrigé par Claire D. (Architecte), 2 déc. »; « Rouvert par vous… » back to Open; nothing if never changed. */
export const statusLine = ({ status, who, d }: IssueStatus): string | null =>
  who
    ? `${status === "open" ? "Rouvert" : PROGRESS_LABELS[status]} par ${who === "You" ? "vous" : displayWho(who)}, ${displayDay(d).toLowerCase()}`
    : null;

const TOAST: Record<IssueStatusKey, string> = {
  open: "Risque rouvert",
  shared: "Risque marqué comme partagé",
  fixed: "Risque marqué comme corrigé",
  resolved: "Risque marqué comme résolu",
};

/**
 * The issue's status pill and its menu (Ouvert, Partagé once a share link exists, Corrigé, Résolu), with who changed
 * it and when under it. Résolu asks for a confirmation.
 */
export const IssueStatusMenu = ({ issue }: { issue: Issue }) => {
  const { state, setIssueStatus } = useStore();
  const [confirming, setConfirming] = useState(false);
  const current = issueStatusOf(issue, state);
  const line = statusLine(current);
  const options: IssueStatusKey[] = ["open", ...(hasShareLink(issue, state) ? (["shared"] as const) : []), "fixed", "resolved"];
  const choose = (status: IssueStatusKey) => {
    if (status === current.status) return;
    if (status === "resolved") return setConfirming(true);
    setIssueStatus([issue.id], status);
    toast.success(TOAST[status]);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Statut : ${PROGRESS_LABELS[current.status]}`}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 self-start rounded-full px-3 text-sm font-bold whitespace-nowrap outline-none focus-visible:shadow-focus",
              STATUS_TONES[current.status],
            )}
          >
            <StatusIcon kind={current.status} />
            {PROGRESS_LABELS[current.status]}
            <ChevronDown aria-hidden="true" className="size-3.5 opacity-70" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-40">
          {options.map((status) => (
            <DropdownMenuItem key={status} onSelect={() => choose(status)}>
              <StatusIcon kind={status} />
              <span className="flex-1">{PROGRESS_LABELS[status]}</span>
              {status === current.status ? <Check aria-hidden="true" className="size-4" /> : null}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {line ? <span className={TYPE.small}>{line}</span> : null}

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Marquer le risque comme résolu ?</DialogTitle>
            <DialogDescription>
              {issue.findings.length === 1
                ? "Son évaluation ne comptera plus comme ouverte."
                : `Ses ${issue.findings.length} évaluations ne compteront plus comme ouvertes.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirming(false)}>
              Annuler
            </Button>
            <Button
              onClick={() => {
                setIssueStatus([issue.id], "resolved");
                setConfirming(false);
                toast.success(TOAST.resolved);
              }}
            >
              Marquer comme résolu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
