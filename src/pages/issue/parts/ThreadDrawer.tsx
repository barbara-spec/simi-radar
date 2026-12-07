import { useEffect, useRef, useState } from "react";
import { cn } from "@repo/ui/lib/utils";
import { Button } from "@repo/ui/components/button";
import { Dialog, DialogContent, DialogTitle } from "@repo/ui/components/dialog";
import { Textarea } from "@repo/ui/components/textarea";
import { user, type Issue } from "@/shared/data";
import { useStore, type Comment } from "@/shared/store";
import { initialsOf, PersonAvatar, threadReplies, TYPE } from "@/shared/ui";
import { splitWho, timeLabel } from "@/pages/issue/parts/Timeline";

/**
 * One chat message: the reader's own on the right (primary bubble, no avatar), everyone else's on the left
 * (avatar, name and role over a neutral bubble). A run of messages by the same person shows the name once.
 */
const Message = ({ c, mine, first }: { c: Comment; mine: boolean; first: boolean }) => {
  const [name, role] = splitWho(c.who);
  const time = <span className="px-1 text-xs font-medium text-foreground">{timeLabel(c)}</span>;
  const bubble = (
    <p
      className={cn(
        "rounded-2xl px-3.5 py-2 text-sm font-medium whitespace-pre-line",
        mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-inset text-foreground-strong",
      )}
    >
      {c.t}
    </p>
  );
  if (mine)
    return (
      <li className={cn("flex flex-col items-end gap-1 pl-12", first ? "mt-3" : "mt-1")}>
        {bubble}
        {time}
      </li>
    );
  return (
    <li className={cn("flex flex-col items-start gap-1 pr-12", first ? "mt-3" : "mt-1")}>
      {first ? (
        <span className="pl-11 text-xs font-medium">
          <b className="font-bold text-foreground-strong">{name}</b>
          {role ? <span className="text-foreground"> · {role.replace(/^ \(|\)$/g, "")}</span> : null}
        </span>
      ) : null}
      <div className="flex min-w-0 items-end gap-3">
        <span className="w-8 shrink-0">{first ? <PersonAvatar initials={initialsOf(c.who)} /> : null}</span>
        {bubble}
      </div>
      <span className="pl-10">{time}</span>
    </li>
  );
};

/**
 * A comment's thread as a chat, in a drawer on the right: « Fil de discussion », the issue title, every message oldest first
 * (the reader's on the right, others' on the left),
 * and a reply box fixed at the bottom (Enter sends, Shift+Enter is a new line). Opening it reads its replies.
 */
export const ThreadDrawer = ({
  issue,
  thread,
  onClose,
  who = "You",
}: {
  issue: Issue;
  /** The comment that started the thread; none = closed. */
  thread: Comment | undefined;
  onClose: () => void;
  who?: string;
}) => {
  const { state, reply, markThreadSeen } = useStore();
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLOListElement>(null);
  const replies = threadReplies(thread?.id, state);
  const messages = thread ? [thread, ...replies] : [];
  // The reader's own messages: signed with their author name, or, for the client, « You » and Peter's seeded ones.
  const isMine = (c: Comment) =>
    c.who === who || (who === "You" && splitWho(c.who)[0].startsWith(`${user.first} `));

  useEffect(() => {
    if (thread?.id) markThreadSeen(thread.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thread?.id]);

  // Newest at the bottom, in view.
  useEffect(() => {
    const list = listRef.current;
    if (list) list.parentElement?.scrollTo({ top: list.parentElement.scrollHeight });
  }, [thread?.id, replies.length]);

  const send = () => {
    if (!thread?.id || !draft.trim()) return;
    reply(thread.id, draft.trim(), who);
    setDraft("");
  };

  return (
    <Dialog open={!!thread} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        aria-describedby={undefined}
        className="top-0 right-0 left-auto flex h-dvh max-h-none w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none border-0 border-l border-border-subtle bg-background p-0 data-open:slide-in-from-right-8 data-open:slide-in-from-bottom-0 sm:w-[30rem] sm:max-w-[30rem]"
      >
        <header className="flex flex-col gap-0.5 border-b border-border-subtle px-5 py-4 pr-14">
          <DialogTitle className={TYPE.section}>Fil de discussion</DialogTitle>
          <span className="truncate text-xs font-medium text-foreground">{issue.title}</span>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 scrollbar-thin">
          <ol ref={listRef} className="flex flex-col [&>li:first-child]:mt-0">
            {messages.map((c, index) => (
              <Message
                key={c.id ?? index}
                c={c}
                mine={isMine(c)}
                first={index === 0 || messages[index - 1].who !== c.who || isMine(messages[index - 1]) !== isMine(c)}
              />
            ))}
          </ol>
        </div>
        <form
          className="flex flex-col gap-2 border-t border-border-subtle bg-card px-5 py-4"
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
        >
          <Textarea
            rows={2}
            autoFocus
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                send();
              }
            }}
            aria-label="Répondre"
            placeholder="Répondre"
          />
          <Button type="submit" size="sm" className="self-end" disabled={!draft.trim()}>
            Répondre
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
