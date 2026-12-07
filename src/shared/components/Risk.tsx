import type { ReactNode } from "react";
import { cn } from "@repo/ui/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@repo/ui/components/tooltip";
import { SEVERITY_LEVELS, severityOf, type SeverityCounts, type SeverityKey, type SeverityLevel } from "@/shared/severity";
import { Chip } from "@/shared/components/Chip";
import { SeverityIcon } from "@/shared/components/Icons";

/** Severity styles on documents: pin badge, observation frame, dot. */
export const SEVERITY_STYLES: Record<SeverityKey, { badge: string; frame: string; dot: string }> = {
  critical: {
    badge: "border-critical bg-card text-foreground-strong",
    frame: "border-critical bg-critical/8",
    dot: "text-critical",
  },
  major: {
    badge: "border-uncertain bg-card text-foreground-strong",
    frame: "border-uncertain bg-uncertain/8",
    dot: "text-uncertain",
  },
  minor: {
    badge: "border-border-strong bg-card text-foreground-strong",
    frame: "border-border-strong bg-neutral/5",
    dot: "text-neutral",
  },
};

export const severityStyle = (g: number) => SEVERITY_STYLES[severityOf(g).tone];

/** Observation frame of a fixed issue. */
export const FIXED_FRAME_CLASS = "border-dashed border-border-strong bg-transparent";

/** Pin of a fixed issue. */
export const FIXED_PIN_CLASS = "border-border-strong bg-muted text-foreground";

export type RiskBadgeProps = {
  /** Data risk (4 to 1); ignored when `level` is given. */
  g?: number;
  level?: SeverityLevel;
  count?: number;
  /** A fixed issue's former level: struck, icon greyed. */
  struck?: boolean;
  size?: "default" | "sm";
  className?: string;
};

/** Chip with the severity icon; the level's definition in a tooltip. */
export const RiskBadge = ({ g, level, count, struck, size = "default", className }: RiskBadgeProps) => {
  const severity = level ?? severityOf(g ?? 1);
  const chip = (
    <Chip
      data-severity={severity.key}
      size={size}
      icon={
        <SeverityIcon
          tone={severity.tone}
          className={cn(size === "sm" ? "size-3" : "size-3.5", struck && "text-neutral opacity-60")}
        />
      }
      className={className}
    >
      {count != null ? `${count} ` : ""}
      {struck ? <s>{severity.label}</s> : severity.label}
    </Chip>
  );
  return (
    <Tooltip>
      <TooltipTrigger asChild>{chip}</TooltipTrigger>
      <TooltipContent className="flex max-w-64 flex-col items-start gap-1 text-xs">
        <span className="flex items-center gap-1.5 font-bold whitespace-nowrap">
          <SeverityIcon tone={severity.tone} className="size-3" />
          {severity.label}
        </span>
        <span className="font-medium">{severity.definition}</span>
      </TooltipContent>
    </Tooltip>
  );
};

/** Same component, the name used in flows. */
export const SeverityBadge = RiskBadge;

/** The severity icon alone (trees, lists). */
export const RiskDot = ({ g, className }: { g: number; className?: string }) => {
  const severity = severityOf(g);
  return (
    <SeverityIcon tone={severity.tone} aria-label={severity.label} aria-hidden={undefined} role="img" className={className} />
  );
};

/** One chip per level present in `counts`. */
export const RiskBreakdown = ({
  counts,
  className,
  size = "sm",
}: {
  counts: SeverityCounts;
  className?: string;
  size?: "default" | "sm";
}) => (
  <span className={cn("flex flex-wrap items-center gap-1", className)}>
    {SEVERITY_LEVELS.filter((level) => counts[level.key]).map((level) => (
      <RiskBadge key={level.key} level={level} count={counts[level.key]} size={size} />
    ))}
  </span>
);

/** Numbered pin on a document: white with a 2px ring in the severity colour. */
export const IssuePin = ({
  n,
  g,
  fixed,
  className,
}: {
  n: ReactNode;
  g: number;
  fixed?: boolean;
  className?: string;
}) => (
  <span
    className={cn(
      "flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full border-2 px-1 text-2xs font-bold tabular-nums shadow-sm",
      fixed ? FIXED_PIN_CLASS : severityStyle(g).badge,
      className,
    )}
  >
    {n}
  </span>
);
