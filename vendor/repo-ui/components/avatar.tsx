import type { ComponentProps } from "react";
import { Avatar as AvatarPrimitive } from "radix-ui";
import { cn } from "@repo/ui/lib/utils";

export function Avatar({
  className,
  size = "default",
  tone = "accent",
  ...props
}: ComponentProps<typeof AvatarPrimitive.Root> & {
  size?: "default" | "sm" | "lg";
  tone?: "accent" | "muted";
}) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      data-tone={tone}
      className={cn(
        "group/avatar relative flex shrink-0 rounded-full border text-xs font-medium select-none data-[size=default]:size-[30px] data-[size=lg]:size-[34px] data-[size=lg]:text-sm data-[size=sm]:size-7 data-[size=sm]:text-2xs",
        tone === "accent"
          ? "border-primary-border bg-primary-subtle text-primary"
          : "border-border-subtle bg-accent text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function AvatarImage({ className, ...props }: ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square size-full rounded-full object-cover", className)}
      {...props}
    />
  );
}

export function AvatarFallback({ className, ...props }: ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn("flex size-full items-center justify-center rounded-full leading-none", className)}
      {...props}
    />
  );
}
