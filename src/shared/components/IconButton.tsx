import type { ComponentProps, ReactNode } from "react";
import { cn } from "@repo/ui/lib/utils";
import { Button } from "@repo/ui/components/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@repo/ui/components/tooltip";

export type IconButtonProps = Omit<ComponentProps<typeof Button>, "children"> & {
  /** Accessible name and tooltip. */
  label: string;
  icon: ReactNode;
  /** Optional count or word after the icon. */
  text?: ReactNode;
  active?: boolean;
};

/** The one style for row and group actions: ghost, muted icon, tooltip; `active` = light primary tint. */
export const IconButton = ({ label, icon, text, active, className, ...props }: IconButtonProps) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button
        type="button"
        variant="ghost"
        size={text == null ? "icon-sm" : "sm"}
        aria-label={label}
        aria-pressed={active}
        className={cn(
          "text-foreground hover:bg-inset hover:text-foreground-strong [&_svg]:text-muted-foreground hover:[&_svg]:text-foreground-strong",
          active &&
            "bg-primary-tint text-primary hover:bg-primary-tint hover:text-primary disabled:opacity-100 [&_svg]:text-primary",
          className,
        )}
        {...props}
      >
        {icon}
        {text != null ? <span className="tabular-nums">{text}</span> : null}
      </Button>
    </TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
);
