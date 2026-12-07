import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Check, CheckCheck, CircleDot, Info, Mail, X } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { Checkbox } from "@repo/ui/components/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@repo/ui/components/tabs";
import { cn } from "@repo/ui/lib/utils";
import { projects } from "@/shared/data";
import { useStore } from "@/shared/store";
import { displayDay, displayWho, EmptyState, FilterMenu, IconButton, PageTitle, plural, SectionTitle, TYPE, todoCountOf, useInbox, type InboxMessage } from "@/shared/ui";

type Tab = "todo" | "archived";

const keyOf = (item: InboxMessage) => item.ids.join(",");

/**
 * Inbox: « To do » and « Read » tabs, a project filter, the notifications on the left and the one in focus on
 * the right. Two gestures on every notification, on the row (on hover) and in the right panel: « Mark as read », and —
 * only when it asks for something — an action button that goes where the task is done. A notification is marked as read
 * by itself once its task is done there (`src/shared/inbox.ts`). Several can be selected and marked as read at once;
 * « Mark all information as read » does it for every information-only notification shown.
 */
export const InboxPage = () => {
  const { state, markRead, setReport, openProject, archive } = useStore();
  const inbox = useInbox();
  const { items, unread, archived } = inbox;
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("todo");
  const [projectFilter, setProjectFilter] = useState<string[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [focusedKey, setFocusedKey] = useState<string | null>(null);

  const rows = items
    .map((item, index) => ({ item, unread: unread[index], archived: archived[index] }))
    .filter((row) => (tab === "archived") === row.archived);
  const shown = rows.filter((row) => !projectFilter.length || projectFilter.includes(row.item.project));
  const todoCount = todoCountOf(inbox);
  const focused = shown.find((row) => keyOf(row.item) === focusedKey) ?? shown[0];
  const infoShown = shown.filter((row) => !row.item.action);
  const selectedRows = shown.filter((row) => selected.has(keyOf(row.item)));

  const projectOptions = projects
    .map((project) => [project.name, project.name, rows.filter((row) => row.item.project === project.name).length] as const)
    .filter(([, , count]) => count > 0)
    .map(([value, label, count]) => [value, label, count] as [string, string, number]);

  const setArchived = (targets: InboxMessage[], value: boolean) => {
    archive(
      targets.flatMap((item) => item.ids),
      value,
    );
    setSelected(new Set());
  };

  /** The action button: opens the project and the report, then the page where the task is done. */
  const act = (item: InboxMessage) => {
    const action = item.action;
    if (!action) return;
    const project = projects.find((p) => p.id === action.project);
    if (project) openProject(project.id, project.state);
    if (action.report) setReport(action.report);
    item.ids.forEach(markRead);
    if (action.doneOnArrival) archive(item.ids);
    if (action.introFirst && action.report && action.report !== "second" && !state.introSeen[action.report]) {
      navigate({ to: "/intro", search: { report: action.report } });
      return;
    }
    navigate({ to: action.to, params: action.params, search: {}, hash: action.hash } as never);
  };

  const toggle = (item: InboxMessage, on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      if (on) next.add(keyOf(item));
      else next.delete(keyOf(item));
      return next;
    });

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-12">
      <PageTitle>Boîte de réception</PageTitle>
      <div className="mt-5 flex items-center justify-between gap-4 border-b border-border-subtle">
        <Tabs
          value={tab}
          onValueChange={(value) => {
            setTab(value as Tab);
            setSelected(new Set());
            setFocusedKey(null);
          }}
        >
          <TabsList aria-label="Boîte de réception" className="border-b-0">
            <TabsTrigger value="todo">
              À faire <span className="tabular-nums">{todoCount}</span>
            </TabsTrigger>
            <TabsTrigger value="archived">
              Lus <span className="tabular-nums">{items.length - todoCount}</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <span className="flex items-center gap-2 pb-1.5">
          {tab === "todo" && infoShown.length ? (
            <Button variant="outline" size="sm" onClick={() => setArchived(infoShown.map((row) => row.item), true)}>
              <CheckCheck aria-hidden="true" />
              Marquer toutes les informations comme lues · {infoShown.length}
            </Button>
          ) : null}
          <FilterMenu label="Projet" selected={projectFilter} options={projectOptions} onChange={setProjectFilter} />
        </span>
      </div>

      <div className="mt-4 flex min-h-[28rem] overflow-hidden rounded-lg border border-border-subtle bg-card">
        {shown.length ? (
          <>
            <ul className="cascade flex w-[28rem] shrink-0 flex-col gap-0.5 border-r border-border-subtle p-1.5">
              {shown.map((row) => {
                const item = row.item;
                const key = keyOf(item);
                const isFocused = focused && keyOf(focused.item) === key;
                const isSelected = selected.has(key);
                return (
                  <li
                    key={key}
                    className={cn(
                      "group relative flex items-start gap-3 rounded-md px-3 py-2.5 transition-colors hover:bg-accent",
                      isFocused && "bg-primary-subtle hover:bg-primary-subtle",
                    )}
                  >
                    {/* The whole row shows the notification in the panel; the controls sit above it. */}
                    <button
                      type="button"
                      onClick={() => {
                        setFocusedKey(key);
                        item.ids.forEach(markRead);
                      }}
                      aria-current={isFocused ? "true" : undefined}
                      aria-label={`${item.title}${item.detail ? ` · ${item.detail}` : ""}`}
                      className="absolute inset-0 cursor-pointer rounded-md"
                    />
                    <span
                      className={cn(
                        "relative z-10 flex h-5 items-center transition-opacity",
                        isSelected || selected.size ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-within:opacity-100",
                      )}
                    >
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={(checked) => toggle(item, checked === true)}
                        aria-label={`Sélectionner ${item.title}`}
                      />
                    </span>
                    {item.action ? (
                      <CircleDot className="pointer-events-none mt-0.5 size-3.5 shrink-0 text-primary" aria-label="Action attendue" />
                    ) : (
                      <Info className="pointer-events-none mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-label="Information" />
                    )}
                    <span className="pointer-events-none flex min-w-0 flex-1 flex-col gap-0.5 text-sm font-medium">
                      <span className={cn("truncate text-foreground-strong", row.unread && "font-bold")}>
                        {item.title}
                        {item.detail ? ` · ${item.detail}` : null}
                      </span>
                      <span className={cn("truncate", TYPE.caption)}>
                        {item.project} · {item.report} · {displayDay(item.date)}
                      </span>
                    </span>
                    {row.unread ? (
                      <span className="pointer-events-none mt-1.5 size-2 shrink-0 rounded-full bg-primary group-hover:hidden" aria-label="Non lu" />
                    ) : null}
                    {/* Row gestures, on hover or keyboard focus. */}
                    <span className="absolute top-1/2 right-2 z-10 hidden -translate-y-1/2 items-center gap-1 rounded-md bg-accent pl-2 group-focus-within:flex group-hover:flex">
                      {item.action && tab === "todo" ? (
                        <Button size="sm" onClick={() => act(item)}>
                          {item.action.label}
                        </Button>
                      ) : null}
                      {tab === "todo" ? (
                        <IconButton label="Marquer comme lu" icon={<Check />} onClick={() => setArchived([item], true)} />
                      ) : item.done?.(state) ? null : (
                        <IconButton label="Marquer comme non lu" icon={<Mail />} onClick={() => setArchived([item], false)} />
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
            {focused ? (
              <NotificationPanel
                item={focused.item}
                tab={tab}
                done={!!focused.item.done?.(state)}
                onAct={act}
                onArchive={setArchived}
              />
            ) : null}
          </>
        ) : (
          <EmptyState
            className="m-6 flex-1"
            title={tab === "todo" ? "Rien à faire" : "Aucune notification lue pour l'instant"}
          />
        )}
      </div>

      {selectedRows.length ? (
        <div className="fixed inset-x-0 bottom-6 z-overlay flex justify-center px-4">
          <div className="flex items-center gap-3 rounded-lg border border-border bg-popover py-2 pr-2 pl-4 shadow-lg">
            <span className="text-sm font-medium text-foreground-strong">
              {plural(selectedRows.length, "notification")} {selectedRows.length > 1 ? "sélectionnées" : "sélectionnée"}
            </span>
            {tab === "todo" ? (
              <Button size="sm" onClick={() => setArchived(selectedRows.map((row) => row.item), true)}>
                <Check aria-hidden="true" />
                Marquer comme lu
              </Button>
            ) : (
              <Button size="sm" onClick={() => setArchived(selectedRows.map((row) => row.item), false)}>
                <Mail aria-hidden="true" />
                Marquer comme non lu
              </Button>
            )}
            <IconButton label="Effacer la sélection" icon={<X />} onClick={() => setSelected(new Set())} />
          </div>
        </div>
      ) : null}
    </main>
  );
};

/** Right panel: the full message, then the same two gestures as the row. */
const NotificationPanel = ({
  item,
  tab,
  done,
  onAct,
  onArchive,
}: {
  item: InboxMessage;
  tab: Tab;
  /** The task is done: it stays archived. */
  done: boolean;
  onAct: (item: InboxMessage) => void;
  onArchive: (items: InboxMessage[], archived: boolean) => void;
}) => (
  <article className="flex flex-1 flex-col gap-4 p-6">
    <span className={TYPE.caption}>
      {item.project} · {item.report} · {displayDay(item.date)}
    </span>
    <SectionTitle>
      {displayWho(item.from)} {item.what}
    </SectionTitle>
    <p className="max-w-prose text-base font-medium whitespace-pre-line text-foreground">{item.body}</p>
    <span className="flex items-center gap-2">
      {item.action && tab === "todo" ? <Button onClick={() => onAct(item)}>{item.action.label}</Button> : null}
      {tab === "todo" ? (
        <Button variant="outline" onClick={() => onArchive([item], true)}>
          <Check aria-hidden="true" />
          Marquer comme lu
        </Button>
      ) : done ? (
        <span className={TYPE.small}>Tâche terminée : marquée comme lue automatiquement.</span>
      ) : (
        <Button variant="outline" onClick={() => onArchive([item], false)}>
          <Mail aria-hidden="true" />
          Marquer comme non lu
        </Button>
      )}
    </span>
  </article>
);
