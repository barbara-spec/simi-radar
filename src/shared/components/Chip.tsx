import type { ComponentProps, ReactNode } from "react";
import { cn } from "@repo/ui/lib/utils";

export type ChipProps = ComponentProps<"span"> & {
  icon?: ReactNode;
  size?: "default" | "sm";
  /** Drops the fill: icon + label in dense rows. */
  bare?: boolean;
};

/** The one badge shape: light neutral fill, no stroke, dark text, coloured icon first. */
export const Chip = ({ icon, size = "default", bare, className, children, ...props }: ChipProps) => (
  <span
    className={cn(
      "inline-flex w-fit shrink-0 items-center font-medium whitespace-nowrap text-foreground-strong tabular-nums",
      bare ? "gap-1.5" : "rounded-full bg-inset",
      !bare && (size === "sm" ? "h-5 gap-1 px-1.5 text-2xs" : "h-6 gap-1.5 px-2 text-xs"),
      bare && (size === "sm" ? "text-2xs" : "text-xs"),
      className,
    )}
    {...props}
  >
    {icon}
    {children}
  </span>
);
