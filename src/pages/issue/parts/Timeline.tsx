import type { ReactNode } from "react";
import type { Comment } from "@/shared/store";
import { displayDay, displayWho, initialsOf, PersonAvatar } from "@/shared/ui";

/**
 * The pieces of one timeline, shared by the issue page's « Discussion et historique » and Overview's « Activité du
 * projet »: an event line (avatar, who, what, day) and the « Nouveau » tag.
 */

/** « Claire D. » and « (Architecte, Atelier Ponant) » apart, to set the role in a lighter weight; as shown. */
export const splitWho = (who: string): [string, string] => {
  const shown = displayWho(who);
  const at = shown.indexOf(" (");
  return at < 0 ? [shown, ""] : [shown.slice(0, at), shown.slice(at)];
};

/** First name only (« Claire D. (Architecte) » → « Claire »). */
export const firstNameOf = (who: string) => splitWho(who)[0].split(" ")[0] ?? who;

export const Who = ({ who }: { who: string }) => {
  const [name, role] = splitWho(who);
  return (
    <>
      <b className="font-bold text-foreground-strong">{name}</b>
      {role ? <span className="text-foreground">{role}</span> : null}
    </>
  );
};

/** « Aujourd'hui, 14:32 » for something just written, else its day. */
export const timeLabel = (c: Pick<Comment, "d" | "at">) =>
  c.d === "Today" && c.at
    ? `aujourd'hui, ${new Date(c.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`
    : displayDay(c.d);

/** One event: avatar, who and what (and an optional detail under it, e.g. a comment's text), the day on the right. */
export const TimelineEvent = ({
  who,
  d,
  detail,
  children,
}: {
  who: string;
  d: string;
  detail?: ReactNode;
  children: ReactNode;
}) => (
  <li className="flex items-start gap-3 text-sm font-medium">
    <PersonAvatar initials={initialsOf(who)} />
    <span className="flex min-w-0 flex-1 flex-col gap-1.5 pt-1">
      <span className="text-foreground-strong">
        <Who who={who} /> {children}
      </span>
      {detail}
    </span>
    <span className="shrink-0 pt-1 text-sm font-medium text-foreground">{displayDay(d)}</span>
  </li>
);

/** « Nouveau » next to an unread comment. */
export const NewTag = () => (
  <span className="rounded-full bg-primary-tint px-1.5 text-2xs font-bold text-primary">Nouveau</span>
);
