import { expert, reportById, type Issue } from "@/shared/data";
import { formatDay, PersonAvatar, TYPE } from "@/shared/ui";
import { evalAnchor } from "@/pages/issue/parts/EvaluationCard";

/** Scrolls to an evaluation's card and highlights it briefly. */
export const goToEvaluation = (id: string) => {
  const card = document.getElementById(evalAnchor(id));
  if (!card) return;
  card.scrollIntoView({ behavior: "smooth", block: "center" });
  card.removeAttribute("data-flash");
  // Restart the flash animation if it is already running.
  void card.offsetWidth;
  card.setAttribute("data-flash", "");
  window.setTimeout(() => card.removeAttribute("data-flash"), 1900);
};

/** `[words](I-51)` in the expert's text. */
const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/** One paragraph, its evaluation links as buttons. */
const Paragraph = ({ text }: { text: string }) => {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    parts.push(text.slice(last, match.index));
    const [, words, id] = match;
    parts.push(
      <button
        key={match.index}
        type="button"
        onClick={() => goToEvaluation(id!)}
        className="cursor-pointer rounded-xs font-bold text-foreground-strong underline decoration-border-strong underline-offset-3 outline-none hover:decoration-foreground-strong focus-visible:shadow-focus"
      >
        {words}
      </button>,
    );
    last = match.index + match[0].length;
  }
  parts.push(text.slice(last));
  return <p className={TYPE.body}>{parts}</p>;
};

/** « Expert's reading »: Rachid's avatar, name, role and date, then his reading of the issue as a whole. */
export const ExpertReading = ({ issue }: { issue: Issue }) => (
  <section className="flex flex-col gap-3" aria-label="Lecture de l'expert">
    <span className="flex items-center gap-2.5">
      <PersonAvatar initials={expert.initials} expert />
      <span className="flex flex-wrap items-baseline gap-x-2">
        <span className={TYPE.sub}>{expert.fullName}</span>
        <span className={TYPE.small}>
          Expert Freeda · {formatDay(reportById.first.date)}
        </span>
      </span>
    </span>
    <div className="flex max-w-3xl flex-col gap-3">
      {issue.summary.split(/\n\n+/).map((paragraph, index) => (
        <Paragraph key={index} text={paragraph} />
      ))}
    </div>
  </section>
);
