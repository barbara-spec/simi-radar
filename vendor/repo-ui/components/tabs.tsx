import type { ComponentProps, ReactNode } from "react";
import { Tabs as TabsPrimitive } from "radix-ui";
import { cn } from "@repo/ui/lib/utils";

export function Tabs(props: ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root data-slot="tabs" {...props} />;
}

export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn("flex items-center gap-0.5 border-b border-border text-muted-foreground", className)}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  children,
  count,
  asChild = false,
  ...props
}: ComponentProps<typeof TabsPrimitive.Trigger> & { count?: ReactNode }) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      asChild={asChild}
      className={cn(
        "relative inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-medium whitespace-nowrap text-muted-foreground transition-colors duration-fast ease-out outline-none after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-transparent hover:text-foreground-strong focus-visible:shadow-focus disabled:pointer-events-none disabled:opacity-50 data-[state=active]:text-foreground-strong data-[state=active]:after:bg-primary [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
      {...props}
    >
      {asChild || count == null ? (
        children
      ) : (
        <>
          {children}
          <span data-slot="tabs-trigger-count" className="text-2xs text-foreground-subtle tabular-nums">
            {count}
          </span>
        </>
      )}
    </TabsPrimitive.Trigger>
  );
}
