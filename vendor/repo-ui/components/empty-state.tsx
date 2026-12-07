import type { ComponentProps } from "react";
import { cn } from "@repo/ui/lib/utils";

export function EmptyState({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "flex flex-col items-center rounded-lg border border-dashed border-border-strong bg-card px-8 py-12 text-center",
        className,
      )}
      {...props}
    />
  );
}

export function EmptyStateIcon({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="empty-state-icon" className={cn("mb-4 text-foreground-subtle [&>svg]:size-6", className)} {...props} />
  );
}

export function EmptyStateTitle({ className, ...props }: ComponentProps<"h3">) {
  return (
    <h3 data-slot="empty-state-title" className={cn("text-lg font-medium text-foreground-strong", className)} {...props} />
  );
}

export function EmptyStateDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-state-description"
      className={cn("mt-2 max-w-md text-sm leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  );
}

export function EmptyStateAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-state-action"
      className={cn("mt-7 flex flex-wrap items-center justify-center gap-2", className)}
      {...props}
    />
  );
}
