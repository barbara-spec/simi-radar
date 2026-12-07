import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { MessageSquare, Share2 } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { Button } from "@repo/ui/components/button";
import { Checkbox } from "@repo/ui/components/checkbox";
import { Textarea } from "@repo/ui/components/textarea";
import type { Issue } from "@/shared/data";
import {
  displayDay,
  displayWho,
  IconButton,
  IssueProgress,
  PersonAvatar,
  RiskBadge,
  initialsOf,
  isUnshared,
  issueComments,
  issueProgress,
  plural,
  resolvedNote,
} from "@/shared/ui";
import { useStore } from "@/shared/store";
import { Reveal } from "@/shared/components/Reveal";
import { OpenIssueButton } from "@/shared/components/OpenIssueButton";

/** What a group passes down to each of its rows. */
export type IssueRowActions = {
  canAct: boolean;
  selected: Set<string>;
  onSelect: (ids: string[], on: boolean) => void;
  onShare: (ids: string[]) => void;
};

/** Checkbox · status, title, its rules · comments and share actions · « Open issue » (shown on hover or focus). Clicking the row opens the issue page. */
export const IssueRow = ({ issue, ...actions }: IssueRowActions & { issue: Issue }) => {
  const { state, comment } = useStore();
  const navigate = useNavigate();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const fixed = resolvedNote(issue, state.report, state);
  const progress = issueProgress(issue, state);
  const comments = issueComments(issue.id, state);
  const unshared = isUnshared(issue, state);
  const openIssue = () => {
    navigate({ to: "/issues/$issueId", params: { issueId: issue.id } });
  };

  return (
    <li className="border-t border-border-subtle first:border-t-0">
      <div
        onClick={openIssue}
        className={cn(
          "group flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors hover:bg-accent",
          actions.selected.has(issue.id) && "bg-primary-subtle",
        )}
      >
        <span className="flex h-5 w-4 shrink-0 items-center" onClick={(event) => event.stopPropagation()}>
          {actions.canAct && !fixed ? (
            <Checkbox
              checked={actions.selected.has(issue.id)}
              onCheckedChange={(checked) => actions.onSelect([issue.id], checked === true)}
              aria-label={`Sélectionner ${issue.title}`}
            />
          ) : null}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <RiskBadge g={issue.g} struck={!!fixed} />
            <IssueProgress progress={progress} fixed={fixed} />
          </span>
          <Link
            to="/issues/$issueId"
            params={{ issueId: issue.id }}
            onClick={(event) => event.stopPropagation()}
            className={cn("self-start font-medium hover:underline", fixed ? "text-foreground" : "text-foreground-strong")}
            style={{ viewTransitionName: `issue-${issue.id}` }}
          >
            {issue.title}
          </Link>
          <span className="text-xs font-medium text-foreground">{plural(issue.findings.length, "évaluation")}</span>
        </div>
        <span className="flex shrink-0 items-center gap-1.5" onClick={(event) => event.stopPropagation()}>
          <IconButton
            label={commentsOpen ? "Masquer les commentaires" : "Commentaires"}
            icon={<MessageSquare />}
            text={comments.length || undefined}
            active={commentsOpen}
            aria-expanded={commentsOpen}
            onClick={() => setCommentsOpen((open) => !open)}
          />
          {actions.canAct && !fixed ? (
            unshared ? (
              <IconButton label="Partager" icon={<Share2 />} onClick={() => actions.onShare([issue.id])} />
            ) : (
              <IconButton
                label="Partagé"
                icon={<Share2 />}
                text="Partagé"
                active
                disabled
              />
            )
          ) : null}
          <OpenIssueButton issueId={issue.id} />
        </span>
      </div>
      <Reveal open={commentsOpen}>
        <div className="mx-4 mb-3 ml-11 flex flex-col gap-3 rounded-md bg-accent p-3">
          {comments.map((c, index) => (
            <div key={index} className="flex items-start gap-2">
              <PersonAvatar initials={initialsOf(c.who)} />
              <span className="flex flex-col gap-0.5">
                <span className="text-xs font-medium text-foreground">
                  <b className="font-medium text-foreground-strong">
                    {displayWho(c.who)}
                  </b>{" "}
                  · {displayDay(c.d)}
                </span>
                <span className="text-sm font-medium text-foreground-strong">{c.t}</span>
              </span>
            </div>
          ))}
          <form
            className="flex items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (draft.trim()) {
                comment(issue.id, draft.trim());
                setDraft("");
              }
            }}
          >
            <Textarea
              rows={1}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Posez une question à Rachid ou à vos contributeurs"
              className="min-h-control flex-1 bg-card"
            />
            <Button type="submit" variant="outline" disabled={!draft.trim()}>
              Commenter
            </Button>
          </form>
        </div>
      </Reveal>
    </li>
  );
};
