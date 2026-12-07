import type { CSSProperties } from "react";
import { LoaderCircle } from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { StatusDot } from "@repo/ui/components/status-dot";

export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      className="toaster group"
      icons={{
        success: <StatusDot status="conform" className="text-conform" />,
        info: <StatusDot status="neutral" className="text-neutral" />,
        warning: <StatusDot status="uncertain" className="text-uncertain" />,
        error: <StatusDot status="nonconform" className="text-nonconform" />,
        loading: <LoaderCircle className="size-3.5 animate-spin text-foreground-subtle" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius-md)",
          "--width": "20rem",
        } as CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "items-start! gap-3! p-3! font-sans text-sm! shadow-lg!",
          icon: "mt-0.5 w-auto!",
          title: "font-medium! text-foreground-strong!",
          description: "text-xs! text-muted-foreground!",
        },
      }}
      {...props}
    />
  );
}
