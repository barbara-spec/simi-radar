import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

/**
 * Prototype state: every user action is kept in localStorage under `radar-client-test:v2`.
 * Account menu → « Reset the prototype » and every launcher entry call `reset()`.
 */
export const STORAGE_KEY = "radar-client-test:v2";
/** Key of the v2 shape (global `sent` / `uploads`), migrated once by `load()`. v3 keyed issues by finding: dropped. */
const LEGACY_STORAGE_KEY = "radar-proto:v2";

export type ReportId = "first" | "second";
export type ProjectState = "published" | "new" | "prep" | "analysis";

/**
 * A comment on an issue, or a reply in a comment's thread. `id`: a top-level comment's id is its thread's id.
 * `at` (ms) orders what happened on the same day; seeded comments have none. `unread`: seeded, not seen yet.
 */
export type Comment = { id?: string; who: string; t: string; d: string; at?: number; unread?: boolean };

/** Something that happened on an issue, kept for its history (« a marqué le risque comme corrigé »…). */
export type IssueEvent = { who: string; what: string; d: string; at?: number };

/** The one status of an issue, whatever the number of its evaluations (7 Dec 2026: evaluations have none). */
export type IssueStatusKey = "open" | "shared" | "fixed" | "resolved";
export type IssueStatus = { status: IssueStatusKey; who: string; d: string; at?: number };

/** What a status change writes in the issue's history. */
export const STATUS_EVENT: Record<IssueStatusKey, string> = {
  open: "a rouvert le risque",
  shared: "a marqué le risque comme partagé",
  fixed: "a marqué le risque comme corrigé",
  resolved: "a marqué le risque comme résolu",
};

/** Who opened a shared link (asked once by the shared-link page). */
export type LinkVisitor = { email: string; role: string };

export type StoreState = {
  projectId: string;
  report: ReportId;
  /** Status of each issue set by someone (else the seeded one, else Open), by issue id. */
  issueStatus: Record<string, IssueStatus>;
  /** Share-link code per shared issue set (issue ids joined by « , »). */
  shareLinks: Record<string, string>;
  /** Issues whose unread comments were seen. */
  commentsSeen: Record<string, true>;
  firstSession: boolean;
  comments: Record<string, Comment[]>;
  /** Replies per thread (the id of the comment that started it), oldest first. */
  replies: Record<string, Comment[]>;
  /** Threads opened in the drawer: their unread replies are read. */
  threadsSeen: Record<string, true>;
  /** Status changes per issue id (shared, marked as fixed, resolved, reopened), oldest first. */
  events: Record<string, IssueEvent[]>;
  /** Files ready to send (then sent), per project id. */
  uploadsFor: Record<string, string[]>;
  cantProvide: Record<string, true>;
  inboxRead: Record<string, true>;
  /** Inbox notifications archived by hand (by notification id). Done tasks archive themselves (`src/shared/inbox.ts`). */
  inboxArchived: Record<string, true>;
  /** Projects whose documents were sent with « Send to Freeda » (thank-you message, review track, upload notifications). */
  sentFor: Record<string, true>;
  /** Reports whose intro slides were seen. */
  introSeen: Partial<Record<ReportId, true>>;
  linkVisitor: LinkVisitor | null;
};

const initialState = (): StoreState => ({
  projectId: "residential",
  report: "first",
  issueStatus: {},
  shareLinks: {},
  commentsSeen: {},
  firstSession: false,
  comments: {},
  replies: {},
  threadsSeen: {},
  events: {},
  uploadsFor: {},
  cantProvide: {},
  inboxRead: {},
  inboxArchived: {},
  sentFor: {},
  introSeen: {},
  linkVisitor: null,
});

/** Reads a saved state; a v2 state's global `sent` / `uploads` move to the project that was open then. */
const parse = (raw: string): StoreState => {
  const { sent, uploads, fixedByLink: _dropped, ...rest } = JSON.parse(raw) as Partial<StoreState> & {
    sent?: boolean;
    uploads?: string[];
    fixedByLink?: unknown;
  };
  const saved: StoreState = { ...initialState(), ...rest };
  if (uploads?.length && !rest.uploadsFor) saved.uploadsFor = { [saved.projectId]: uploads };
  if (sent) saved.sentFor = { ...saved.sentFor, [saved.projectId]: true };
  // A report saved before the Re-analysis was removed (« rv ») falls back to the first analysis.
  if (saved.report !== "first" && saved.report !== "second") saved.report = "first";
  return saved;
};

const load = (): StoreState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return parse(raw);
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    localStorage.removeItem("radar-proto:v3");
    // v1 kept a status per evaluation: dropped with the move to one status per issue.
    localStorage.removeItem("radar-client-test:v1");
    return legacy ? parse(legacy) : initialState();
  } catch {
    return initialState();
  }
};

/** Files ready to send (or sent) for a project, the open one by default. */
export const uploadsOf = (state: StoreState, projectId = state.projectId): string[] => state.uploadsFor[projectId] ?? [];

/** True once the project's documents were sent with « Send to Freeda ». */
export const isSent = (state: StoreState, projectId = state.projectId): boolean => !!state.sentFor[projectId];

export type Store = {
  state: StoreState;
  setReport: (report: ReportId) => void;
  /** Opens a project; the selected report follows the project's state. */
  openProject: (projectId: string, projectState: ProjectState) => void;
  setFirstSession: (on: boolean) => void;
  /** Sets the status of these issues and logs it on each (« a marqué le risque comme corrigé »…). */
  setIssueStatus: (issueIds: string[], status: IssueStatusKey, who?: string) => void;
  /** The share link code of these issues, generated (and logged) the first time. */
  createShareLink: (issueIds: string[]) => string;
  /** « Done and mark issue as Shared ». */
  share: (issueIds: string[]) => void;
  markCommentsSeen: (issueId: string) => void;
  /** Starts a thread on the issue. */
  comment: (issueId: string, text: string, who?: string) => void;
  /** Replies in a thread (`threadId`: the id of the comment that started it). */
  reply: (threadId: string, text: string, who?: string) => void;
  markThreadSeen: (threadId: string) => void;
  addUploads: (files: string[]) => void;
  removeUpload: (file: string) => void;
  send: () => void;
  toggleCantProvide: (key: string) => void;
  markRead: (messageId: string) => void;
  /** Archives (true) or moves back to To do (false) these notifications; archiving also marks them as read. */
  archive: (messageIds: string[], archived?: boolean) => void;
  markIntroSeen: (report: ReportId) => void;
  setLinkVisitor: (visitor: LinkVisitor | null) => void;
  reset: () => void;
};

/** The events of these issues with one more, today. */
const logEvent = (s: StoreState, ids: string[], who: string, what: string): StoreState["events"] => {
  const at = Date.now();
  return {
    ...s.events,
    ...Object.fromEntries(ids.map((id) => [id, [...(s.events[id] ?? []), { who, what, d: "Today", at }]])),
  };
};

/** These issues set to `status`, logged on each. */
const withStatus = (s: StoreState, ids: string[], status: IssueStatusKey, who: string): Partial<StoreState> => {
  const at = Date.now();
  return {
    issueStatus: { ...s.issueStatus, ...Object.fromEntries(ids.map((id) => [id, { status, who, d: "Today", at }])) },
    events: logEvent(s, ids, who, STATUS_EVENT[status]),
  };
};

/** The code of the demo issue's link is fixed (« /s/7Kq2 »); any other is drawn at random. */
const newShareCode = (key: string): string =>
  key === "wheelchair-access"
    ? "7Kq2"
    : Array.from({ length: 4 }, () => "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 56)]).join("");

const StoreContext = createContext<Store | null>(null);

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<StoreState>(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable: the prototype still works for this session */
    }
  }, [state]);

  const update = useCallback(
    (patch: (s: StoreState) => Partial<StoreState>) => setState((s) => ({ ...s, ...patch(s) })),
    [],
  );

  const store = useMemo<Store>(
    () => ({
      state,
      setReport: (report) => update(() => ({ report })),
      openProject: (projectId, projectState) =>
        update(() => ({ projectId, report: projectState === "prep" ? "second" : "first" })),
      setFirstSession: (on) =>
        update(() =>
          on ? { firstSession: true, projectId: "residential", report: "first" } : { firstSession: false },
        ),
      setIssueStatus: (ids, status, who = "You") => update((s) => withStatus(s, ids, status, who)),
      createShareLink: (ids) => {
        const key = ids.join(",");
        const existing = state.shareLinks[key];
        if (existing) return existing;
        const code = newShareCode(key);
        update((s) =>
          s.shareLinks[key]
            ? {}
            : {
                shareLinks: { ...s.shareLinks, [key]: code },
                events: logEvent(s, ids, "You", "a généré un lien de partage"),
              },
        );
        return code;
      },
      share: (ids) => update((s) => withStatus(s, ids, "shared", "You")),
      markCommentsSeen: (id) => update((s) => ({ commentsSeen: { ...s.commentsSeen, [id]: true } })),
      comment: (id, text, who = "You") =>
        update((s) => ({
          comments: {
            ...s.comments,
            [id]: [...(s.comments[id] ?? []), { id: `c-${Date.now()}`, who, t: text, d: "Today", at: Date.now() }],
          },
        })),
      reply: (threadId, text, who = "You") =>
        update((s) => ({
          replies: {
            ...s.replies,
            [threadId]: [...(s.replies[threadId] ?? []), { id: `r-${Date.now()}`, who, t: text, d: "Today", at: Date.now() }],
          },
        })),
      markThreadSeen: (threadId) => update((s) => ({ threadsSeen: { ...s.threadsSeen, [threadId]: true } })),
      addUploads: (files) =>
        update((s) => {
          const current = uploadsOf(s);
          return { uploadsFor: { ...s.uploadsFor, [s.projectId]: [...current, ...files.filter((f) => !current.includes(f))] } };
        }),
      removeUpload: (file) =>
        update((s) => ({ uploadsFor: { ...s.uploadsFor, [s.projectId]: uploadsOf(s).filter((f) => f !== file) } })),
      send: () => update((s) => ({ sentFor: { ...s.sentFor, [s.projectId]: true } })),
      toggleCantProvide: (key) =>
        update((s) => {
          const cantProvide = { ...s.cantProvide };
          if (cantProvide[key]) delete cantProvide[key];
          else cantProvide[key] = true;
          return { cantProvide };
        }),
      markRead: (id) => update((s) => ({ inboxRead: { ...s.inboxRead, [id]: true } })),
      archive: (ids, archived = true) =>
        update((s) => {
          const inboxArchived = { ...s.inboxArchived };
          ids.forEach((id) => (archived ? (inboxArchived[id] = true) : delete inboxArchived[id]));
          return {
            inboxArchived,
            inboxRead: archived ? { ...s.inboxRead, ...Object.fromEntries(ids.map((id) => [id, true as const])) } : s.inboxRead,
          };
        }),
      markIntroSeen: (report) => update((s) => ({ introSeen: { ...s.introSeen, [report]: true } })),
      setLinkVisitor: (visitor) => update(() => ({ linkVisitor: visitor })),
      reset: () => setState(initialState()),
    }),
    [state, update],
  );

  return <StoreContext value={store}>{children}</StoreContext>;
};

export function useStore(): Store {
  const store = use(StoreContext);
  if (!store) throw new Error("StoreProvider not found in tree");
  return store;
}
