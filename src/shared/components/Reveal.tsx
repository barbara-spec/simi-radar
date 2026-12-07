import type { ReactNode } from "react";
import { Collapsible, CollapsibleContent } from "@repo/ui/components/collapsible";
import { cn } from "@repo/ui/lib/utils";

/** Controlled height animation: shows its children when `open`. */
export const Reveal = ({ open, children, className }: { open: boolean; children: ReactNode; className?: string }) => (
  <Collapsible open={open}>
    <CollapsibleContent
      className={cn(
        "overflow-hidden animation-duration-300 data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down",
        className,
      )}
    >
      {children}
    </CollapsibleContent>
  </Collapsible>
);
