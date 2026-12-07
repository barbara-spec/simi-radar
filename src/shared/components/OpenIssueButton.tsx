import { Link } from "@tanstack/react-router";
import { cn } from "@repo/ui/lib/utils";
import { Button } from "@repo/ui/components/button";

/*
 * « Open issue » / « Open document » at the end of a list row: hidden until the row (a `group`) is hovered or
 * holds the keyboard focus, so a row says how to open it without a permanent button. Its space is always kept
 * (fixed width): nothing shifts when it appears.
 */

/** Fixed width of « Open issue », so a group header can keep the same slot and its share icon lines up with the rows'. */
export const OPEN_ISSUE_SLOT = "w-[7.5rem]";
/** Fixed width of « Open document » (also the width of its table column). */
export const OPEN_DOCUMENT_SLOT = "w-[9rem]";

const reveal =
  "opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100";

/** A real link, for rows that hold other actions (Issues flagged). */
export const OpenIssueButton = ({ issueId }: { issueId: string }) => (
  <Button asChild variant="outline" size="sm" className={cn("shrink-0", OPEN_ISSUE_SLOT, reveal)}>
    <Link to="/issues/$issueId" params={{ issueId }} tabIndex={-1} onClick={(event) => event.stopPropagation()}>
      Ouvrir le risque
    </Link>
  </Button>
);

/** The same button inside a row that is itself the link (« Issues to address in priority »): a label, not a second link. */
export const OpenIssueHint = () => (
  <Button asChild variant="outline" size="sm" className={cn("shrink-0", OPEN_ISSUE_SLOT, reveal)}>
    <span aria-hidden="true">Ouvrir le risque</span>
  </Button>
);

/** « Open document » at the end of a Documents analysed row: opens the document viewer. */
export const OpenDocumentButton = ({ slug }: { slug: string }) => (
  <Button asChild variant="outline" size="sm" className={cn("shrink-0", OPEN_DOCUMENT_SLOT, reveal)}>
    <Link to="/documents/$slug" params={{ slug }} tabIndex={-1} onClick={(event) => event.stopPropagation()}>
      Ouvrir le document
    </Link>
  </Button>
);
