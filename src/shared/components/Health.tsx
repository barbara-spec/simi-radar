import { cn } from "@repo/ui/lib/utils";
import { HEALTH_LABELS, type HealthTone, type ProjectHealth } from "@/shared/health";
import { Chip } from "@/shared/components/Chip";
import { HealthIcon } from "@/shared/components/Icons";

export const HEALTH_BAR_TONES: Record<HealthTone, string> = {
  conform: "bg-conform",
  uncertain: "bg-uncertain",
  nonconform: "bg-nonconform",
};

/** Chip with the health ring icon. */
export const HealthBadge = ({ tone, className }: { tone: HealthTone; className?: string }) => (
  <Chip className={className} icon={<HealthIcon tone={tone} />}>
    {HEALTH_LABELS[tone]}
  </Chip>
);

/** Icon + dark label, larger. */
export const HealthVerdict = ({ tone, className }: { tone: HealthTone; className?: string }) => (
  <Chip bare className={cn("text-base", className)} icon={<HealthIcon tone={tone} className="size-4" />}>
    {HEALTH_LABELS[tone]}
  </Chip>
);

/** One bar per outcome in its health tone (worst first). */
export const OutcomeToneBars = ({ tones, className }: { tones: HealthTone[]; className?: string }) => (
  <span className={cn("flex gap-1", className)} aria-hidden="true">
    {tones.map((tone, index) => (
      <span
        key={index}
        className={cn("h-2 flex-1 origin-left animate-grow-x rounded-full", HEALTH_BAR_TONES[tone])}
        style={{ animationDelay: `${index * 60}ms` }}
      />
    ))}
  </span>
);

/** Outcome count per health tone. */
export const OutcomeToneList = ({ status, className }: { status: ProjectHealth; className?: string }) => (
  <ul className={cn("flex flex-col gap-1 text-sm font-medium text-foreground-strong", className)}>
    {(["nonconform", "uncertain", "conform"] as const)
      .filter((tone) => status.byTone[tone])
      .map((tone) => (
        <li key={tone} className="flex items-center gap-2">
          <HealthIcon tone={tone} />
          <b className="font-bold tabular-nums">{status.byTone[tone]}</b>
          {HEALTH_LABELS[tone]}
        </li>
      ))}
  </ul>
);
