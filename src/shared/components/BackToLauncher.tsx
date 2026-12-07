import { Link } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";

/** Discreet link back to the entry launcher, bottom left, above everything. */
export const BackToLauncher = ({ className }: { className?: string }) => (
  <Link
    to="/"
    className={cn(
      "fixed bottom-4 left-4 z-toast inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground shadow-sm hover:text-foreground-strong",
      className,
    )}
  >
    <FileText aria-hidden="true" className="size-3.5 text-muted-foreground" />
    Retour au lanceur
  </Link>
);
