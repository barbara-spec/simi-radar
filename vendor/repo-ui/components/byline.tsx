import type { ComponentProps } from "react";
import { cn } from "@repo/ui/lib/utils";

export function Byline({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="byline" className={cn("flex items-center gap-3", className)} {...props} />;
}

export function BylineText({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="byline-text" className={cn("flex min-w-0 flex-col leading-snug", className)} {...props} />;
}

export function BylineName({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="byline-name"
      className={cn("truncate text-sm font-medium text-foreground-strong", className)}
      {...props}
    />
  );
}

export function BylineMeta({ className, ...props }: ComponentProps<"span">) {
  return <span data-slot="byline-meta" className={cn("truncate text-xs text-muted-foreground", className)} {...props} />;
}
