import { cn } from "@repo/ui/lib/utils";
import { PROGRESS_LABELS, RULE_STATUS_LABELS, type Progress, type RuleStatusKey } from "@/shared/progress";
import { StatusIcon, type StatusIconKind } from "@/shared/components/Icons";

/** Grey dot + label, for anything that is not a progress or rule status (document state). */
export const NeutralLabel = ({ label, className, hollow }: { label: string; className?: string; hollow?: boolean }) => (
  <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap text-foreground", className)}>
    <span
      aria-hidden="true"
      className={cn("size-1.5 shrink-0 rounded-full", hollow ? "border border-neutral" : "bg-neutral")}
    />
    {label}
  </span>
);

/** Document state label (= `NeutralLabel`). */
export const DocumentState = NeutralLabel;

/** Status icon + dark label. */
export const StatusLabel = ({ kind, label, className }: { kind: StatusIconKind; label: string; className?: string }) => (
  <span
    className={cn("inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap text-foreground-strong", className)}
  >
    <StatusIcon kind={kind} />
    {label}
  </span>
);

/** Issue progress; `fixed` (e.g. « Fixed on 21 Nov ») replaces the label with a check icon. */
export const IssueProgress = ({
  progress,
  fixed,
  className,
}: {
  progress: Progress;
  fixed?: string;
  className?: string;
}) => <StatusLabel className={className} kind={fixed ? "resolved" : progress} label={fixed ?? PROGRESS_LABELS[progress]} />;

export const RuleStatus = ({ status, className }: { status: RuleStatusKey; className?: string }) => (
  <StatusLabel className={className} kind={status === "verified" ? "verified" : "risk"} label={RULE_STATUS_LABELS[status]} />
);
