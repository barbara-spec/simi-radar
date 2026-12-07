import { useState } from "react";
import { Reply } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { Button } from "@repo/ui/components/button";
import { Textarea } from "@repo/ui/components/textarea";
import type { Issue } from "@/shared/data";
import { useStore, type Comment } from "@/shared/store";
import {
  initialsOf,
  issueComments,
  issueTimeline,
  PersonAvatar,
  plural,
  threadReplies,
  unreadReplies,
} from "@/shared/ui";
import { Part } from "@/pages/issue/parts/Part";
import { firstNameOf, NewTag, timeLabel, TimelineEvent, Who } from "@/pages/issue/parts/Timeline";
import { ThreadDrawer } from "@/pages/issue/parts/ThreadDrawer";

/** Anchor of the discussion (« 1 nouveau » scrolls there). */
export const DISCUSSION_ID = "discussion";

/** One message inside a thread card: who · when (« Nouveau » if unread), then the text; no frame of its own. */
const Message = ({ c, isNew, className }: { c: Comment; isNew?: boolean; className?: string }) => (
  <span className={cn("flex flex-col gap-1", className)}>
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium">
      <span>
        <Who who={c.who} />
        <span className="text-foreground"> · {timeLabel(c)}</span>
      </span>
      {isNew ? <NewTag /> : null}
    </span>
    <span className="text-sm font-medium whitespace-pre-line text-foreground-strong">{c.t}</span>
  </span>
);

/**
 * A comment thread as one light card: the first comment; under a hairline, « N autres réponses » with who replied and
 * the last reply (the ones between are folded); then « Répondre ». The whole card opens the thread in the drawer.
 */
const ThreadInline = ({
  thread,
  isNew,
  onOpen,
  hash,
}: {
  thread: Comment;
  isNew: boolean;
  onOpen: () => void;
  hash?: string;
}) => {
  const { state } = useStore();
  const replies = threadReplies(thread.id, state);
  const unread = unreadReplies(thread.id, state) > 0;
  // Only the first and the last message show; the ones between fold into one line.
  const last = replies.at(-1);
  const folded = replies.slice(0, -1);
  const foldedPeople = [...new Map(folded.map((reply) => [firstNameOf(reply.who), reply.who])).entries()];
  const small = "ring-2 ring-card data-[size=sm]:size-5 data-[size=sm]:text-[9px]";

  return (
    <li data-hash={hash} className="flex items-start gap-3">
      <PersonAvatar initials={initialsOf(thread.who)} />
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 cursor-pointer flex-col rounded-lg bg-card text-left ring-1 ring-border-subtle transition-colors hover:bg-accent/40"
      >
        <Message c={thread} isNew={isNew} className="px-4 pt-3 pb-3" />
        {last ? (
          <span className="flex flex-col gap-2.5 border-t border-border-subtle px-4 pt-3 pb-3">
            {folded.length ? (
              <span className="flex items-center gap-2 text-sm font-medium text-foreground-strong">
                <span className="flex -space-x-1.5">
                  {foldedPeople.slice(0, 4).map(([name, who]) => (
                    <PersonAvatar key={name} initials={initialsOf(who)} size="sm" className={small} />
                  ))}
                </span>
                <span>
                  <b className="font-bold">{plural(folded.length, "autre réponse", "autres réponses")}</b>
                  <span className="text-foreground"> · {foldedPeople.map(([name]) => name).join(", ")}</span>
                </span>
              </span>
            ) : null}
            <span className="flex items-start gap-2">
              <PersonAvatar initials={initialsOf(last.who)} size="sm" className={cn(small, "mt-px")} />
              <Message c={last} isNew={unread && !!last.unread} className="min-w-0 flex-1" />
            </span>
          </span>
        ) : null}
        <span className="flex items-center gap-1.5 border-t border-border-subtle px-4 py-2 text-sm font-medium text-foreground">
          <Reply aria-hidden="true" className="size-4 text-muted-foreground" />
          Répondre
        </span>
      </button>
    </li>
  );
};

/**
 * « Discussion et historique »: the comment box (a new thread), then one timeline, newest first, of events and
 * comment threads (each once, at its first comment); a thread opens in the drawer.
 * `newTags`: unread comments get « Nouveau » (kept while the page is open, even once the badge is cleared).
 * `who`: author of new comments (« You » in Radar, the visitor on the shared link).
 */
export const Discussion = ({ issue, newTags, who = "You" }: { issue: Issue; newTags: boolean; who?: string }) => {
  const { state, comment } = useStore();
  const [draft, setDraft] = useState("");
  const [openThread, setOpenThread] = useState<string>();
  const timeline = issueTimeline(issue, state);
  const latestComment = timeline.findIndex((item) => item.kind === "comment");
  const threadOpen = openThread ? issueComments(issue.id, state).find((c) => c.id === openThread) : undefined;

  return (
    <div id={DISCUSSION_ID} className="scroll-mt-(--sticky-top)">
      <Part title="Discussion et historique">
        <form
          className="flex items-start gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim()) return;
            comment(issue.id, draft.trim(), who);
            setDraft("");
          }}
        >
          <PersonAvatar initials={initialsOf(who)} />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Textarea
              data-hash-focus="reply"
              rows={2}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              aria-label="Ajouter un commentaire"
              placeholder="Posez une question, apportez du contexte ou expliquez votre désaccord"
            />
            <Button type="submit" variant="outline" size="sm" className="self-end" disabled={!draft.trim()}>
              Commenter
            </Button>
          </div>
        </form>

        <ol className="flex flex-col gap-4">
          {timeline.map((item, i) =>
            item.kind === "event" ? (
              <TimelineEvent key={i} who={item.e.who} d={item.e.d}>
                {item.e.what}
              </TimelineEvent>
            ) : (
              <ThreadInline
                key={i}
                hash={i === latestComment ? "reply" : undefined}
                thread={item.c}
                isNew={newTags && !!item.c.unread}
                onOpen={() => item.c.id && setOpenThread(item.c.id)}
              />
            ),
          )}
        </ol>
      </Part>
      <ThreadDrawer issue={issue} thread={threadOpen} onClose={() => setOpenThread(undefined)} who={who} />
    </div>
  );
};
