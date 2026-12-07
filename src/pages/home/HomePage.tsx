import { useMemo, useState } from "react";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { toast } from "sonner";
import { ChevronDown, CirclePlay, Inbox, Layers, List, ChartNoAxesGantt, Map as MapIcon, Search, type LucideIcon } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { InputGroup, InputGroupAddon, InputGroupControl } from "@repo/ui/components/input-group";
import { ToggleGroup, ToggleGroupItem } from "@repo/ui/components/toggle-group";
import { cn } from "@repo/ui/lib/utils";
import { DATES, expert, projects, user, useVisibleProjects, withProject, type Project } from "@/shared/data";
import { useStore } from "@/shared/store";
import {
  HealthBadge,
  projectSummary,
  PageTitle,
  PersonAvatar,
  SectionTitle,
  TYPE,
  outcomesAtRiskText,
  projectHealth,
  useInboxTodoCount,
} from "@/shared/ui";
import { Reveal } from "@/shared/components/Reveal";
import { ProjectsMap } from "@/pages/home/ProjectsMap";
import { ProjectsTimeline } from "@/pages/home/ProjectsTimeline";
import { WelcomeDialog } from "@/pages/home/WelcomeDialog";

export type HomeView = "list" | "timeline" | "map";

const VIEWS: { value: HomeView; label: string; icon: LucideIcon }[] = [
  { value: "list", label: "Liste", icon: List },
  { value: "timeline", label: "Chronologie", icon: ChartNoAxesGantt },
  { value: "map", label: "Carte", icon: MapIcon },
];

/** Lower case without accents, for the search. */
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

const greeting = () => {
  const hour = new Date().getHours();
  return hour < 18 ? "Bonjour" : "Bonsoir";
};

/** Home: greeting, what is waiting, and the projects by rollout (list, timeline or map). */
export const HomePage = () => {
  const [query, setQuery] = useState("");
  /** Rollouts collapsed by the user. */
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const { state, openProject } = useStore();
  const navigate = useNavigate();
  const { first, view = "map" } = useSearch({ from: "/home" });
  const visibleProjects = useVisibleProjects();
  const firstSession = state.firstSession;
  const waitingCount = useInboxTodoCount();

  const groups: [string, Project[]][] = [...new Set(visibleProjects.map((project) => project.rollout))]
    .map((rollout): [string, Project[]] => [
      rollout,
      visibleProjects.filter(
        (project) =>
          project.rollout === rollout && (!query || normalize(`${rollout} ${project.name}`).includes(normalize(query))),
      ),
    ])
    .filter(([, rolloutProjects]) => rolloutProjects.length);

  const matchingProjects = useMemo(
    () =>
      visibleProjects.filter(
        (project) => !query || normalize(`${project.rollout} ${project.name}`).includes(normalize(query)),
      ),
    [visibleProjects, query],
  );

  const open = (project: Project) => {
    openProject(project.id, project.state);
    navigate({ to: "/project" });
  };

  const newProject = projects.find((project) => project.state === "new")!;
  const watchTour = () => toast.info("La vidéo n'est pas incluse dans le prototype");

  return (
    <main className="cascade mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-12">
      <PageTitle>{firstSession ? (user.first ? `Bienvenue sur Radar, ${user.first}` : "Bienvenue sur Radar") : `${greeting()}${user.first ? `, ${user.first}` : ""}`}</PageTitle>
      <WelcomeDialog open={!!first} onClose={() => navigate({ to: "/home", replace: true })} />
      {firstSession ? (
        <section className="flex items-center gap-6 rounded-lg border border-border-subtle bg-card p-card">
          <button
            type="button"
            onClick={watchTour}
            aria-label="Lire la vidéo de 2 minutes"
            className="group relative flex aspect-video w-60 shrink-0 cursor-pointer items-center justify-center rounded-md bg-primary-tint"
          >
            <CirclePlay aria-hidden="true" className="size-10 text-primary transition-transform group-hover:scale-110" />
            <span className="absolute right-2 bottom-2 rounded-sm bg-card px-1.5 py-0.5 text-xs font-medium text-foreground-strong tabular-nums">
              2:00
            </span>
          </button>
          <div className="flex flex-1 flex-col gap-3">
            <h2 className={TYPE.section}>Bienvenue chez Freeda{user.first ? `, ${user.first}` : ""}</h2>
            <p className="text-base font-medium text-foreground-strong">
              En 2 minutes : ce qu'est Freeda, comment {expert.name} analyse vos projets, et ce que nous attendons
              de vous avant vos premiers documents pour {newProject.name} (échéance : {DATES.documentsDue}).
            </p>
            <Button onClick={watchTour} className="self-start">
              <CirclePlay aria-hidden="true" />
              Voir la vidéo
            </Button>
          </div>
        </section>
      ) : null}
      {waitingCount && !firstSession ? (
        <section className="flex flex-wrap items-center gap-4 rounded-lg border border-border-subtle bg-card p-card">
          <PersonAvatar initials={expert.initials} expert size="lg" />
          <p className="flex-1 text-base font-medium text-foreground-strong">
            {waitingCount} {waitingCount === 1 ? "élément demande" : "éléments demandent"} votre attention
          </p>
          <Button asChild>
            <Link to="/inbox">
              <Inbox aria-hidden="true" />
              Ouvrir la boîte de réception
            </Link>
          </Button>
        </section>
      ) : null}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>Projets par déploiement</SectionTitle>
          <span className="flex flex-wrap items-center gap-3">
            <InputGroup className="w-72">
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
              <InputGroupControl
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher un projet ou un déploiement"
                aria-label="Rechercher des projets"
              />
            </InputGroup>
            <span className="flex items-center gap-2">
              <span id="views-label" className="text-sm font-medium text-foreground">
                Vues :
              </span>
              <ToggleGroup
                type="single"
                value={view}
                onValueChange={(value: string) => {
                  if (value)
                    navigate({
                      to: "/home",
                      search: { view: value === "map" ? undefined : (value as Exclude<HomeView, "map">) },
                      replace: true,
                    });
                }}
                aria-labelledby="views-label"
              >
                {VIEWS.map(({ value, label, icon: Icon }) => (
                  <ToggleGroupItem
                    key={value}
                    value={value}
                    aria-label={`Vue ${label.toLowerCase()}`}
                    className="data-[state=on]:border-primary! data-[state=on]:bg-primary-tint! data-[state=on]:text-primary! data-[state=on]:[&_svg]:text-primary!"
                  >
                    <Icon aria-hidden="true" />
                    {label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </span>
          </span>
        </div>
        {groups.length ? (
          view === "timeline" ? (
            <ProjectsTimeline groups={groups} onOpen={open} />
          ) : view === "map" ? (
            <ProjectsMap projects={matchingProjects} onOpen={open} />
          ) : (
            <div className="cascade flex flex-col gap-5">
              {groups.map(([rollout, rolloutProjects]) => {
                const expanded = !!query || !collapsed[rollout];
                return (
                  <section
                    key={rollout}
                    aria-label={rollout}
                    className="overflow-hidden rounded-lg border border-border bg-card shadow-sm"
                  >
                    <h3>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() => setCollapsed((current) => ({ ...current, [rollout]: expanded }))}
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-2.5 bg-secondary px-4 py-3 text-left transition-colors hover:bg-inset",
                          expanded && "border-b border-border",
                        )}
                      >
                        <ChevronDown
                          aria-hidden="true"
                          className={cn("size-4 text-muted-foreground transition-transform", !expanded && "-rotate-90")}
                        />
                        <Layers aria-hidden="true" className="size-4 text-muted-foreground" />
                        <span className={TYPE.item}>{rollout}</span>
                        <span className="text-xs font-medium text-foreground">
                          {rolloutProjects.length} {rolloutProjects.length > 1 ? "projets" : "projet"}
                        </span>
                      </button>
                    </h3>
                    <Reveal open={expanded}>
                      <table className="w-full table-fixed text-sm font-medium">
                        <colgroup>
                          <col className="w-[32%]" />
                          <col className="w-[28%]" />
                          <col className="w-[16%]" />
                          <col className="w-[24%]" />
                        </colgroup>
                        <thead>
                          <tr className="text-left text-xs font-medium text-foreground">
                            <th className="px-4 pt-2.5 pb-1.5 font-medium">Projet</th>
                            <th className="px-4 pt-2.5 pb-1.5 font-medium">Dernière analyse</th>
                            <th className="px-4 pt-2.5 pb-1.5 font-medium">Statut</th>
                            <th className="px-4 pt-2.5 pb-1.5 font-medium">Prochaine analyse</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rolloutProjects.map((project) => {
                            const summary = projectSummary(project);
                            const health = withProject(project.id, () => projectHealth(state, "first"));
                            return (
                              <tr
                                key={project.id}
                                onClick={() => open(project)}
                                className="cursor-pointer border-t border-border-subtle transition-colors hover:bg-accent"
                              >
                                <td className="px-4 py-3 text-foreground-strong">{project.name}</td>
                                <td className="px-4 py-3">{summary.latest}</td>
                                <td className="px-4 py-3">
                                  {summary.hasReport ? (
                                    <span className="flex flex-col items-start gap-1">
                                      <HealthBadge tone={health.tone} />
                                      <span className="text-xs font-medium text-foreground">
                                        {outcomesAtRiskText(health)}
                                      </span>
                                    </span>
                                  ) : (
                                    <span className="text-xs font-medium text-foreground">Pas encore vérifié</span>
                                  )}
                                </td>
                                <td className="px-4 py-3">
                                  <span className="flex flex-col">
                                    <span>{summary.next}</span>
                                    <span className="text-xs font-medium text-foreground">{summary.when}</span>
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </Reveal>
                  </section>
                );
              })}
            </div>
          )
        ) : (
          <p className="py-6 text-center text-sm font-medium text-foreground">Aucun projet ne correspond.</p>
        )}
      </section>
    </main>
  );
};
