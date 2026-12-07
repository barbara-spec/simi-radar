import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Building2, Maximize2, X } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { cn } from "@repo/ui/lib/utils";
import { PROJECT_STATE_LABELS, withProject, type Project } from "@/shared/data";
import { useStore } from "@/shared/store";
import type { HealthTone } from "@/shared/health";
import { HealthBadge, IconButton, outcomesAtRiskText, projectHealth, projectSummary, TYPE } from "@/shared/ui";
import { prefersReducedMotion } from "@/shared/hooks/useCountUp";

const MAP_STYLE = "https://tiles.openfreemap.org/styles/positron";

type MarkerTone = HealthTone | "none";

const MARKER_BG: Record<MarkerTone, string> = {
  conform: "bg-conform",
  uncertain: "bg-uncertain",
  nonconform: "bg-nonconform",
  none: "bg-primary",
};

/** Layers of the positron style hidden to keep the map calm. */
const HIDDEN_LAYERS = [
  /^park$/,
  /^building$/,
  /^highway-name-(path|minor)$/,
  /^landcover/,
  /^landuse/,
  /^waterway/,
  /^water_name/,
  /^aeroway/,
  /^airport$/,
  /^railway/,
  /^road_(area_)?pier$/,
  /^highway_path$/,
  /^highway-shield/,
  /^road_shield/,
  /^boundary_3$/,
  /^label_(other|village|town|state)$/,
];

/** Layers shown only from a minimum zoom. */
const MIN_ZOOMS: [RegExp, number][] = [
  [/^(tunnel_)?highway_motorway|^highway_motorway_bridge/, 8],
  [/^highway_major/, 11],
  [/^highway_minor$/, 13],
  [/^label_city$/, 9],
];

const simplifyStyle = (map: maplibregl.Map) => {
  for (const layer of map.getStyle().layers) {
    if (HIDDEN_LAYERS.some((pattern) => pattern.test(layer.id))) map.setLayoutProperty(layer.id, "visibility", "none");
    const minZoom = MIN_ZOOMS.find(([pattern]) => pattern.test(layer.id))?.[1];
    if (minZoom != null) map.setLayerZoomRange(layer.id, minZoom, layer.maxzoom ?? 24);
  }
};

const boundsOf = (projects: Project[]) => {
  const bounds = new maplibregl.LngLatBounds();
  projects.forEach((project) => bounds.extend(project.coords));
  return bounds;
};

/** Home « Map » view: a globe with a marker per project, a list on the left and a card for the selected one. */
export const ProjectsMap = ({ projects, onOpen }: { projects: Project[]; onOpen: (project: Project) => void }) => {
  const { state } = useStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const dotsRef = useRef<Record<string, HTMLElement | null>>({});
  const [selected, setSelected] = useState<Project | null>(null);
  const [offline, setOffline] = useState(false);
  const toneOf = (project: Project): MarkerTone =>
    projectSummary(project).hasReport ? withProject(project.id, () => projectHealth(state, "first")).tone : "none";
  const motion = (duration: number) => (prefersReducedMotion() ? 0 : duration);

  const fitAll = (list: Project[] = projects) => {
    const map = mapRef.current;
    if (!map || !list.length) return;
    map.fitBounds(boundsOf(list), {
      padding: { top: 80, bottom: 80, left: 320, right: 80 },
      maxZoom: 9,
      pitch: 0,
      bearing: 0,
      duration: motion(2600),
      essential: true,
    });
  };

  const focus = (project: Project) => {
    setSelected(project);
    mapRef.current?.flyTo({
      center: project.coords,
      zoom: 13.5,
      pitch: 45,
      bearing: -15,
      speed: 0.9,
      curve: 1.6,
      duration: motion(4200),
      padding: { left: 0, right: 360, top: 0, bottom: 0 },
      essential: true,
    });
  };

  useEffect(() => {
    if (!containerRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLE,
      center: [10, 30],
      zoom: 1.2,
      attributionControl: { compact: true },
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
    map.on("style.load", () => {
      map.setProjection({ type: "globe" });
      simplifyStyle(map);
      map.setPaintProperty("background", "background-color", "#f7f7f6");
      map.setPaintProperty("water", "fill-color", "#dde5e4");
      for (const layerId of ["boundary_2", "boundary_disputed"]) {
        if (map.getLayer(layerId)) map.setPaintProperty(layerId, "line-color", "#b5b5b1");
      }
    });
    map.on("error", (event) => {
      if (!map.isStyleLoaded() && /style|Failed to fetch/i.test(String(event.error))) setOffline(true);
    });
    map.on("load", () => {
      setTimeout(() => fitAll(), 400);
    });
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const markers = projects.map((project, index) => {
      const element = document.createElement("button");
      element.type = "button";
      element.setAttribute("aria-label", project.name);
      element.className = "group flex size-9 items-center justify-center";
      element.innerHTML = `
        <span class="absolute inset-0 animate-ping rounded-full opacity-30 ${MARKER_BG[toneOf(project)]}" style="animation-duration:2.4s;animation-delay:${index * 300}ms"></span>
        <span data-dot class="relative flex size-7 items-center justify-center rounded-full border-2 border-white shadow-lg transition-transform group-hover:scale-125 ${MARKER_BG[toneOf(project)]}">
          <span class="size-2 rounded-full bg-white"></span>
        </span>`;
      element.addEventListener("click", (event) => {
        event.stopPropagation();
        focus(project);
      });
      dotsRef.current[project.id] = element.querySelector<HTMLElement>("[data-dot]");
      return new maplibregl.Marker({ element }).setLngLat(project.coords).addTo(map);
    });
    return () => markers.forEach((marker) => marker.remove());
  }, [projects]);

  useEffect(() => {
    Object.entries(dotsRef.current).forEach(([id, dot]) => dot?.classList.toggle("scale-125", id === selected?.id));
  }, [selected]);

  const showAll = () => {
    setSelected(null);
    fitAll();
  };

  return (
    <div className="relative h-[38rem] overflow-hidden rounded-lg border border-border bg-secondary shadow-sm">
      <div ref={containerRef} className="h-full w-full" />
      {offline ? (
        <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm font-medium text-foreground-strong">
          La carte a besoin d'une connexion internet pour s'afficher.
        </p>
      ) : null}
      <nav
        aria-label="Projets sur la carte"
        className="absolute top-3 left-3 flex w-72 flex-col overflow-hidden rounded-lg border border-border bg-card/95 shadow-lg backdrop-blur"
      >
        <div className="flex items-center justify-between gap-2 border-b border-border-subtle px-3 py-2">
          <span className="text-sm font-bold text-foreground-strong">
            {projects.length} {projects.length > 1 ? "projets" : "projet"}
          </span>
          <Button variant="ghost" size="sm" onClick={showAll}>
            <Maximize2 aria-hidden="true" />
            Tous les projets
          </Button>
        </div>
        <ul className="flex max-h-80 flex-col overflow-y-auto py-1">
          {projects.map((project) => (
            <li key={project.id}>
              <button
                type="button"
                onClick={() => focus(project)}
                onMouseEnter={() => dotsRef.current[project.id]?.classList.add("scale-125")}
                onMouseLeave={() =>
                  selected?.id !== project.id && dotsRef.current[project.id]?.classList.remove("scale-125")
                }
                className={cn(
                  "flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors hover:bg-accent",
                  selected?.id === project.id && "bg-primary-tint",
                )}
              >
                <span className={cn("size-2.5 shrink-0 rounded-full", MARKER_BG[toneOf(project)])} />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium text-foreground-strong">{project.name}</span>
                  <span className="truncate text-xs font-medium text-foreground">
                    {project.place} · {project.rollout}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      {selected ? (
        <ProjectCard
          key={selected.id}
          project={selected}
          tone={toneOf(selected)}
          onClose={showAll}
          onOpen={() => onOpen(selected)}
        />
      ) : null}
    </div>
  );
};

/** The selected project's card, on the right of the map. */
const ProjectCard = ({
  project,
  tone,
  onClose,
  onOpen,
}: {
  project: Project;
  tone: MarkerTone;
  onClose: () => void;
  onOpen: () => void;
}) => {
  const { state } = useStore();
  const summary = projectSummary(project);
  const health = withProject(project.id, () => projectHealth(state, "first"));
  return (
    <section
      aria-label={project.name}
      className="absolute top-3 right-14 flex max-h-[calc(100%-1.5rem)] w-80 animate-story-slide flex-col gap-4 overflow-y-auto rounded-lg border border-border bg-card p-4 shadow-xl"
    >
      <header className="flex items-start gap-3">
        <span
          className={cn("flex size-9 shrink-0 items-center justify-center rounded-md text-white", MARKER_BG[tone])}
        >
          <Building2 aria-hidden="true" className="size-4" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 className={TYPE.section}>{project.name}</h3>
          <span className="text-xs font-medium text-foreground">
            {project.place} · {project.rollout}
          </span>
        </span>
        <IconButton label="Fermer" icon={<X />} onClick={onClose} />
      </header>
      <dl className="grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-3 text-sm font-medium">
        <dt className="text-foreground">Statut</dt>
        <dd className="flex flex-col items-start gap-1">
          {summary.hasReport ? (
            <>
              <HealthBadge tone={health.tone} />
              <span className="text-xs font-medium text-foreground-strong">{outcomesAtRiskText(health)}</span>
            </>
          ) : (
            <span className="text-foreground-strong">{PROJECT_STATE_LABELS[project.state]}</span>
          )}
        </dd>
        <dt className="text-foreground">Dernière analyse</dt>
        <dd className="text-foreground-strong">{summary.latest}</dd>
        <dt className="text-foreground">Prochaine analyse</dt>
        <dd className="flex flex-col text-foreground-strong">
          {summary.next}
          <span className="text-xs font-medium text-foreground">{summary.when}</span>
        </dd>
      </dl>
      <Button onClick={onOpen}>
        Ouvrir le projet
      </Button>
    </section>
  );
};
