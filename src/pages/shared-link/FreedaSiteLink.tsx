import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";

export const FREEDA_URL = "https://freeda.so";

/** Bold link to Freeda's website, opening in a new tab. */
export const FreedaSiteLink = ({ className, children }: { className?: string; children: ReactNode }) => (
  <a
    href={FREEDA_URL}
    target="_blank"
    rel="noopener noreferrer"
    className={cn("inline-flex items-center gap-1 font-bold text-foreground-strong underline-offset-2 hover:underline", className)}
  >
    {children}
    <ArrowUpRight aria-hidden="true" className="size-4" />
  </a>
);
