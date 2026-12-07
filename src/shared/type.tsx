import type { ComponentProps } from "react";
import { cn } from "@repo/ui/lib/utils";

// ── Type scale (the one place for text styles) ─────────────────────────────
//
// Every text in the app takes one of these roles. Headings: Switzer for the page and its sections,
// Satoshi bold below. Text: Satoshi, medium weight (Satoshi has no 600: never `font-semibold` on it).
//
//   page     H1  Switzer 27px / 600   the page's name (project, Inbox, Archives, an issue's title)
//   section  H2  Switzer 17px / 600   a section of a page, a side panel's or a dialog's title
//   item     H3  Satoshi 15px / bold  the title of a block inside a section: a card, a group, a rule
//   sub      H4  Satoshi 13.5px / bold  a small heading: a panel part, a filter group, a field group
//   lead         Satoshi 17px / 500   the opening sentence of a page or a block
//   body         Satoshi 15px / 500   reading text; also the primary text of a list row
//   small        Satoshi 13.5px / 500 secondary text: a row's second line, labels, values in a property list
//   caption      Satoshi 12px / 500   meta: column headers, dates, counts, small group labels (never uppercase)
//   display      Switzer, large, 600  a key number (the status count, story slides)

export const TYPE = {
  page: "font-heading text-2xl font-semibold tracking-tight text-foreground-strong",
  section: "font-heading text-lg leading-snug font-semibold text-foreground-strong",
  item: "text-base font-bold text-foreground-strong",
  sub: "text-sm font-bold text-foreground-strong",
  lead: "text-lg font-medium leading-relaxed text-foreground-strong",
  body: "text-base font-medium leading-relaxed text-foreground",
  rowTitle: "text-base font-medium text-foreground-strong",
  small: "text-sm font-medium text-foreground",
  caption: "text-xs font-medium text-foreground",
  /** Alias of `small`, kept for the issue page's labels. */
  label: "text-sm font-medium text-foreground",
  /** Alias of `small`. */
  meta: "text-sm font-medium text-foreground",
} as const;

/** H1 · Switzer 27px / 600. */
export const PageTitle = ({ className, ...props }: ComponentProps<"h1">) => (
  <h1 className={cn(TYPE.page, className)} {...props} />
);

/** H2 · Switzer 17px / 600. */
export const SectionTitle = ({ className, ...props }: ComponentProps<"h2">) => (
  <h2 className={cn(TYPE.section, className)} {...props} />
);

/** H3 · Satoshi 15px / bold. */
export const ItemTitle = ({ className, ...props }: ComponentProps<"h3">) => (
  <h3 className={cn(TYPE.item, className)} {...props} />
);

/** H4 · Satoshi 13.5px / bold. */
export const SubTitle = ({ className, ...props }: ComponentProps<"h4">) => (
  <h4 className={cn(TYPE.sub, className)} {...props} />
);

