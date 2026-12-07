import type { ComponentProps } from "react";
import { cva } from "class-variance-authority";
import { Label as LabelPrimitive } from "radix-ui";
import { cn } from "@repo/ui/lib/utils";

const labelVariants = cva(
  "flex items-center gap-2 leading-snug select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "text-xs font-medium text-foreground",
        eyebrow: "text-2xs font-medium tracking-wide text-foreground-subtle uppercase tabular-nums",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export function Label({
  className,
  variant = "default",
  ...props
}: ComponentProps<typeof LabelPrimitive.Root> & { variant?: "default" | "eyebrow" }) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      data-variant={variant}
      className={cn(labelVariants({ variant }), className)}
      {...props}
    />
  );
}
