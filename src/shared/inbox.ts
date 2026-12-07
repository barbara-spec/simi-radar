import { issueById, projectOfIssue, projects, reportById, withProject } from "@/shared/data";
import { useStore, type ReportId, type StoreState } from "@/shared/store";

/**
 * Inbox notifications (rule in CLAUDE.md « Inbox »): one notification = one task or one event.
 * The list shows two lines — `title` (· `detail`), then `project · report · date` — with an icon that says
 * whether an action is expected. Two gestures on every notification: Archive, and — only when it asks for
 * something — an action button that navigates to where it is done (`action`). A notification archives itself
 * once its task is done there (`done`), or as soon as the button is used when landing there is the task
 * (`action.doneOnArrival`: open the report, see what changed, check a fix).
 */
export type InboxMessage = {
  /** Every id the item stands for (several when same-day notifications of one task are grouped). */
  ids: string[];
  /** "action": something is expected from the user; "info": just information. */
  kind: "action" | "info";
  /** Line 1: what is expected or what happened, verb first, a few words. */
  title: string;
  /** Optional short detail after a middle dot (due date, count, report date). */
  detail?: string;
  /** Line 2: project name · report name, then the date. */
  project: string;
  report: string;
  date: string;
  /** Detail panel: who it comes from, the full sentence and the full content. */
  from: string;
  what: string;
  body: string;
  /** Only when the notification asks the user to do something; information-only notifications have none. */
  action?: InboxAction;
  /** The task is done (sent the documents, replied…): the notification archives itself. */
  done?: (state: StoreState) => boolean;
  /** What the notification is about (an issue title), listed in the detail panel of a group. */
  subject?: string;
  /** Same-day notifications with the same task are grouped into one item. */
  task?: {
    key: string;
    groupTitle: (count: number) => string;
    groupWhat: (count: number) => string;
    groupBody: string;
    groupAction: InboxAction;
  };
  /** Subjects of a grouped item. */
  subjects?: string[];
};

export type InboxAction = {
  label: string;
  to: "/project" | "/project/issues" | "/issues/$issueId";
  report?: ReportId;
  params?: { issueId: string };
  /** Project to open first (the inbox spans every project). */
  project?: string;
  /** Element of the target page to scroll to (its id); `reply` also focuses the comment box. */
  hash?: string;
  /** Show the report's intro slides first if they were not seen. */
  introFirst?: true;
  /** Landing on the target is the task: using the button archives the notification. */
  doneOnArrival?: true;
};

const projectName = (id: string) => projects.find((project) => project.id === id)!.name;



/** The project waiting for its first documents (first session). */
export const NEW_PROJECT = projects.find((project) => project.state === "new")!;

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** « 1 risque marqué comme corrigé »: a contributor marked an issue as fixed from the shared link. */
const markedAsFixed = (issueId: string, date: string): InboxMessage => {
  const project = projectOfIssue(issueId) ?? projects[0]!.id;
  const { issue, report } = withProject(project, () => ({ issue: issueById[issueId]!, report: reportById.first!.name }));
  return {
    ids: [`fixed-${issueId}-${date}`],
    kind: "action",
    title: "1 risque marqué comme corrigé",
    detail: "à vérifier",
    project: projectName(project),
    report,
    date,
    from: "Lien partagé",
    what: `a marqué « ${issue.title} » comme corrigé`,
    body: `Un intervenant a marqué le risque « ${issue.title} » comme corrigé depuis le lien partagé. Vérifiez la correction, puis marquez le risque comme résolu.`,
    action: {
      label: "Vérifier la correction",
      to: "/issues/$issueId",
      params: { issueId: issue.id },
      project,
      doneOnArrival: true,
    },
    subject: issue.title,
    task: {
      key: "marked-as-fixed",
      groupTitle: (count) => `${plural(count, "risque")} ${count === 1 ? "marqué comme corrigé" : "marqués comme corrigés"}`,
      groupWhat: (count) => `a marqué ${plural(count, "risque")} comme ${count === 1 ? "corrigé" : "corrigés"}`,
      groupBody:
        "Des intervenants ont marqué ces risques comme corrigés depuis le lien partagé. Vérifiez chaque correction, puis marquez les risques comme résolus.",
      groupAction: {
        label: "Vérifier les corrections",
        to: "/project/issues",
        report: "first",
        project,
        doneOnArrival: true,
      },
    },
  };
};

/** The full demo, newest first. */
export const INBOX_MESSAGES: InboxMessage[] = [];

/** First session: a realistic, almost empty inbox (one notification). */
export const FIRST_SESSION_MESSAGES: InboxMessage[] = INBOX_MESSAGES.filter((m) => m.ids[0] === "docs-first");

/** Merges same-day notifications of one task into a single item (« 3 issues marked as fixed »). */
export function groupNotifications(items: InboxMessage[]): InboxMessage[] {
  const out: InboxMessage[] = [];
  for (const item of items) {
    const group = item.task
      ? out.find((other) => other.task?.key === item.task!.key && other.date === item.date && other.project === item.project)
      : undefined;
    if (!group) {
      out.push(item);
      continue;
    }
    const task = item.task!;
    const ids = [...group.ids, ...item.ids];
    const subjects = [...(group.subjects ?? [group.subject ?? ""]), item.subject ?? ""];
    out[out.indexOf(group)] = {
      ...group,
      ids,
      subjects,
      title: task.groupTitle(ids.length),
      what: task.groupWhat(ids.length),
      body: `${task.groupBody}\n\n${subjects.map((subject) => `· ${subject}`).join("\n")}`,
      action: task.groupAction,
    };
  }
  return out;
}

/** Number of notifications of the full demo that start unread (the three latest). */
const UNREAD_AT_START = 3;

export type InboxView = {
  items: InboxMessage[];
  unread: boolean[];
  /** Archived by hand, or its task is done. */
  archived: boolean[];
};

/**
 * Inbox items, newest first, with for each whether it is unread and archived.
 * Issues marked as fixed today from the shared link become live notifications, grouped by day.
 */
export function useInbox(): InboxView {
  const { state } = useStore();
  const today = state.firstSession
    ? []
    : Object.entries(state.issueStatus)
        .filter(([id, status]) => status.status === "fixed" && status.who !== "You" && projectOfIssue(id))
        .map(([id]) => ({ ...markedAsFixed(id, "Aujourd'hui"), ids: [`fixed-${id}-today`] }));
  const base = state.firstSession ? FIRST_SESSION_MESSAGES : INBOX_MESSAGES;
  const items = groupNotifications([...today, ...base]);
  const archived = items.map((item) => item.ids.every((id) => state.inboxArchived[id]) || !!item.done?.(state));
  const unread = items.map(
    (item, index) =>
      !archived[index] &&
      // base.indexOf is -1 for live or grouped items, which start unread too.
      (state.firstSession || base.indexOf(item) < UNREAD_AT_START) &&
      !item.ids.every((id) => state.inboxRead[id]),
  );
  return { items, unread, archived };
}

/** Number of items in « To do » (not marked as read, task not done): the one count of the Inbox tab, the top bar and Home. */
export const todoCountOf = (view: InboxView): number => view.archived.filter((archived) => !archived).length;

export const useInboxTodoCount = (): number => todoCountOf(useInbox());
