/**
 * The one entry point for pages: shared components, constants and the type scale.
 * Pages import from "@/shared/ui" only.
 */

// ── Type scale: `src/shared/type.tsx` ──────────────────────────────────────

export * from "@/shared/type";

/** Back navigation is a text link. */
export const backLinkClass =
  "inline-flex items-center gap-1 rounded-sm text-sm font-normal text-foreground transition-colors hover:text-foreground-strong focus-visible:shadow-focus outline-none [&_svg]:size-4";

// ── Shared components ──────────────────────────────────────────────────────

export * from "@/shared/components/Chip";
export * from "@/shared/components/Icons";
export * from "@/shared/components/Risk";
export * from "@/shared/components/Status";
export * from "@/shared/components/Health";
export * from "@/shared/components/IconButton";
export * from "@/shared/components/GroupByMenu";
export * from "@/shared/components/FilterMenu";
export * from "@/shared/components/FilterRail";
export * from "@/shared/components/EmptyState";
export * from "@/shared/components/People";
export * from "@/shared/components/TopBar";
export * from "@/shared/components/EmailTemplate";
export * from "@/shared/components/StorySlides";
export * from "@/shared/components/BackToLauncher";
export * from "@/shared/components/RuleDetail";

// ── Shared logic and constants ─────────────────────────────────────────────

export * from "@/shared/format";
export * from "@/shared/severity";
export * from "@/shared/progress";
export * from "@/shared/health";
export * from "@/shared/inbox";
export * from "@/shared/projects";
