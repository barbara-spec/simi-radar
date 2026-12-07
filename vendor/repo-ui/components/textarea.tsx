import type { ComponentProps } from "react";
import { cn } from "@repo/ui/lib/utils";

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full resize-y rounded-md border border-border-input bg-card px-3 py-2 text-sm leading-relaxed text-foreground-strong transition-[border-color,box-shadow] duration-fast outline-none placeholder:text-foreground-subtle focus-visible:border-primary-border focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
        className,
      )}
      {...props}
    />
  );
}
