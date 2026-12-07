import type { ReactNode } from "react";
import { cn } from "@repo/ui/lib/utils";
import { TYPE } from "@/shared/type";
import {
  EmptyState as EmptyStateFrame,
  EmptyStateAction,
  EmptyStateDescription,
  EmptyStateIcon,
  EmptyStateTitle,
} from "@repo/ui/components/empty-state";

/** Framed empty state, or `compact` inside a list. */
export const EmptyState = ({
  title,
  description,
  icon,
  action,
  compact,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
}) =>
  compact ? (
    <div className={cn("px-4 py-8 text-center", className)}>
      <p className="text-sm font-medium text-foreground-strong">{title}</p>
      {description ? <p className="mt-1 text-xs font-medium text-foreground">{description}</p> : null}
    </div>
  ) : (
    <EmptyStateFrame className={cn("rounded-lg border border-dashed border-border py-16", className)}>
      {icon ? <EmptyStateIcon>{icon}</EmptyStateIcon> : null}
      <EmptyStateTitle className={TYPE.item}>{title}</EmptyStateTitle>
      {description ? <EmptyStateDescription className={TYPE.small}>{description}</EmptyStateDescription> : null}
      {action ? <EmptyStateAction>{action}</EmptyStateAction> : null}
    </EmptyStateFrame>
  );
