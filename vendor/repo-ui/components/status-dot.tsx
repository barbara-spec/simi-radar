import type { ComponentProps } from "react";
import { cn } from "@repo/ui/lib/utils";

export type StatusDotStatus = "conform" | "uncertain" | "nonconform" | "neutral";

export function StatusDot({
  className,
  status = "neutral",
  ...props
}: ComponentProps<"span"> & { status?: StatusDotStatus }) {
  return (
    <span
      data-slot="status-dot"
      data-status={status}
      aria-hidden="true"
      className={cn("inline-block size-1.5 shrink-0 rounded-full bg-current", className)}
      {...props}
    />
  );
}
