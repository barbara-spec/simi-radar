import { createContext, useContext, type ComponentProps, type CSSProperties } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { cn } from "@repo/ui/lib/utils";

const toggleVariants = cva(
  "group/toggle-button inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-sm border text-xs whitespace-nowrap transition-colors duration-fast outline-none select-none focus-visible:z-10 focus-visible:shadow-focus disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive data-[state=on]:font-medium [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border-transparent text-muted-foreground hover:bg-inset hover:text-foreground-strong data-[state=on]:bg-primary-subtle data-[state=on]:text-primary",
        outline:
          "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground-strong data-[state=on]:border-primary-border data-[state=on]:bg-primary-subtle data-[state=on]:text-primary",
      },
      size: {
        default: "h-control-sm min-w-control-sm px-3 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        sm: "h-6 min-w-6 px-2 text-2xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        lg: "h-control min-w-control px-4 text-sm has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
      },
      status: {
        conform: "data-[state=on]:border-conform data-[state=on]:bg-conform-bg data-[state=on]:text-conform-fg",
        uncertain: "data-[state=on]:border-uncertain data-[state=on]:bg-uncertain-bg data-[state=on]:text-uncertain-fg",
        nonconform:
          "data-[state=on]:border-nonconform data-[state=on]:bg-nonconform-bg data-[state=on]:text-nonconform-fg",
        neutral: "data-[state=on]:border-neutral data-[state=on]:bg-neutral-bg data-[state=on]:text-neutral-fg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ToggleVariant = NonNullable<VariantProps<typeof toggleVariants>["variant"]>;
type ToggleSize = NonNullable<VariantProps<typeof toggleVariants>["size"]>;
export type ToggleStatus = NonNullable<VariantProps<typeof toggleVariants>["status"]>;
type Orientation = "horizontal" | "vertical";

/** Status dot shown inside an "on" item that carries a status. */
export function ToggleStatusDot() {
  return (
    <span
      aria-hidden="true"
      data-slot="toggle-status-dot"
      className="hidden size-1.5 shrink-0 rounded-full bg-current group-data-[state=on]/toggle-button:inline-block"
    />
  );
}

type ToggleGroupContextValue = {
  variant?: ToggleVariant;
  size?: ToggleSize;
  spacing: number;
  orientation: Orientation;
};

const ToggleGroupContext = createContext<ToggleGroupContextValue>({
  size: "default",
  variant: "outline",
  spacing: 1.5,
  orientation: "horizontal",
});

export function ToggleGroup({
  className,
  variant = "outline",
  size,
  spacing = 1.5,
  orientation = "horizontal",
  columns,
  style,
  children,
  ...props
}: ComponentProps<typeof ToggleGroupPrimitive.Root> & {
  variant?: ToggleVariant;
  size?: ToggleSize;
  spacing?: number;
  orientation?: Orientation;
  columns?: number;
}) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      data-columns={columns}
      style={
        {
          "--gap": spacing,
          "--columns": columns ? `repeat(${columns}, minmax(0, 1fr))` : undefined,
          ...style,
        } as CSSProperties
      }
      className={cn(
        "group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-sm data-vertical:flex-col data-vertical:items-stretch data-columns:grid data-columns:w-full data-columns:grid-cols-(--columns) data-columns:*:w-full",
        className,
      )}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant, size, spacing, orientation }}>{children}</ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  );
}

export function ToggleGroupItem({
  className,
  children,
  variant,
  size,
  status,
  ...props
}: ComponentProps<typeof ToggleGroupPrimitive.Item> & {
  variant?: ToggleVariant;
  size?: ToggleSize;
  status?: ToggleStatus;
}) {
  const context = useContext(ToggleGroupContext);
  const resolvedVariant = context.variant || variant || "outline";
  const resolvedSize = context.size || size || "default";
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      data-variant={resolvedVariant}
      data-size={resolvedSize}
      data-spacing={context.spacing}
      data-status={status}
      className={cn(
        "shrink-0 group-data-[spacing=0]/toggle-group:rounded-none group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-l-sm group-data-vertical/toggle-group:data-[spacing=0]:first:rounded-t-sm group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-r-sm group-data-vertical/toggle-group:data-[spacing=0]:last:rounded-b-sm group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:border-l-0 group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:border-t-0 group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-l group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-t",
        toggleVariants({ variant: resolvedVariant, size: resolvedSize, status }),
        className,
      )}
      {...props}
    >
      {status && <ToggleStatusDot />}
      {children}
    </ToggleGroupPrimitive.Item>
  );
}
