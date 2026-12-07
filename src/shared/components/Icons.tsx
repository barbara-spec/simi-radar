import type { ComponentProps } from "react";
import { cn } from "@repo/ui/lib/utils";
import type { HealthTone } from "@/shared/health";
import type { SeverityKey } from "@/shared/severity";

/** 14px icon on a 16px grid. */
export const IconFrame = ({ className, children, ...props }: ComponentProps<"svg">) => (
  <svg viewBox="0 0 16 16" aria-hidden="true" className={cn("size-3.5 shrink-0", className)} {...props}>
    {children}
  </svg>
);

export const SEVERITY_ICON_TONES: Record<SeverityKey, string> = {
  critical: "text-critical",
  major: "text-uncertain",
  minor: "text-neutral",
};

/** Three bars, the first `filled` ones opaque. */
const Bars = ({ filled }: { filled: number }) => (
  <>
    {[5, 9, 13].map((height, index) => (
      <rect
        key={height}
        x={1.5 + index * 5}
        y={14.5 - height}
        width={3}
        height={height}
        rx={1}
        fill="currentColor"
        opacity={index < filled ? 1 : 0.25}
      />
    ))}
  </>
);

export type SeverityIconProps = ComponentProps<"svg"> & { tone: SeverityKey };

/** Critical: red rounded square with « ! » · Major: three amber bars · Minor: one grey bar of three. */
export const SeverityIcon = ({ tone, className, ...props }: SeverityIconProps) => (
  <IconFrame className={cn(SEVERITY_ICON_TONES[tone], className)} {...props}>
    {tone === "critical" ? (
      <>
        <rect x="1" y="1" width="14" height="14" rx="3.5" fill="currentColor" />
        <rect x="7.1" y="3.75" width="1.8" height="5.5" rx="0.9" fill="#fff" />
        <circle cx="8" cy="11.6" r="1.05" fill="#fff" />
      </>
    ) : (
      <Bars filled={tone === "major" ? 3 : 1} />
    )}
  </IconFrame>
);

/** Pie slice filling `part` (0–1) of the inner circle. */
const PieFill = ({ part }: { part: number }) => {
  if (part <= 0) return null;
  if (part >= 1) return <circle cx="8" cy="8" r="4" fill="currentColor" />;
  const angle = part * 2 * Math.PI;
  const x = 8 + 4 * Math.sin(angle);
  const y = 8 - 4 * Math.cos(angle);
  return <path d={`M8 8 L8 4 A4 4 0 ${part > 0.5 ? 1 : 0} 1 ${x} ${y} Z`} fill="currentColor" />;
};

const Ring = ({ part, dashed }: { part: number; dashed?: boolean }) => (
  <>
    <circle
      cx="8"
      cy="8"
      r="6.25"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeDasharray={dashed ? "2.2 1.8" : undefined}
    />
    <PieFill part={part} />
  </>
);

/** Not applicable: a light ring crossed by a dash. */
const NotApplicableGlyph = () => (
  <>
    <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M5.2 8h5.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </>
);

const CheckGlyph = () => (
  <>
    <circle cx="8" cy="8" r="7" fill="currentColor" />
    <path
      d="M5 8.2 7.1 10.2 11 6"
      fill="none"
      stroke="#fff"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </>
);

export const STATUS_ICON_TONES = {
  open: "text-neutral",
  shared: "text-shared",
  fixed: "text-fixed",
  resolved: "text-conform",
  closed: "text-conform",
  risk: "text-uncertain",
  verified: "text-conform",
  published: "text-conform",
  progress: "text-primary",
  waiting: "text-uncertain",
  planned: "text-border-strong",
  unchecked: "text-uncertain",
  na: "text-neutral",
} as const;

export type StatusIconKind = keyof typeof STATUS_ICON_TONES;

export type StatusIconProps = ComponentProps<"svg"> & { kind: StatusIconKind };

export const StatusIcon = ({ kind, className, ...props }: StatusIconProps) => (
  <IconFrame className={cn(STATUS_ICON_TONES[kind], className)} {...props}>
    {kind === "open" ? <Ring part={0} dashed /> : null}
    {kind === "shared" ? <Ring part={0.5} /> : null}
    {kind === "fixed" ? <Ring part={0.75} /> : null}
    {kind === "risk" || kind === "progress" ? <Ring part={0.5} /> : null}
    {kind === "waiting" ? <Ring part={0} dashed /> : null}
    {kind === "planned" ? <Ring part={0} /> : null}
    {kind === "unchecked" ? <Ring part={0} dashed /> : null}
    {kind === "na" ? <NotApplicableGlyph /> : null}
    {kind === "resolved" || kind === "closed" || kind === "verified" || kind === "published" ? <CheckGlyph /> : null}
  </IconFrame>
);

export const HEALTH_ICON_TONES: Record<HealthTone, string> = {
  conform: "text-conform",
  uncertain: "text-uncertain",
  nonconform: "text-nonconform",
};

export type HealthIconProps = ComponentProps<"svg"> & { tone: HealthTone };

export const HealthIcon = ({ tone, className, ...props }: HealthIconProps) => (
  <IconFrame className={cn(HEALTH_ICON_TONES[tone], className)} {...props}>
    <Ring part={1} />
  </IconFrame>
);
