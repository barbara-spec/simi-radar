import { useEffect, useRef, useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@repo/ui/components/tooltip";
import { Link, useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { Button } from "@repo/ui/components/button";
import { useStore } from "@/shared/store";
import { documentBySlug, pageSrc, pages, ruleById } from "@/shared/data";
import { backLinkClass, DocumentState, EmptyState, FIXED_FRAME_CLASS, isOpen, IssuePin, IssueProgress, issueProgress, plural, resolvedNote, RiskBadge, severityStyle, SubTitle } from "@/shared/ui";
import { documentRows, issuesOnDocument } from "@/pages/project/documents/documentRows";
import { ProofViewerProvider } from "@/pages/issue/parts/ProofViewer";
import { useZoomPan, ZoomControls } from "@/shared/components/ZoomPan";
import { MarkCard } from "@/pages/documents/MarkCard";
import { DocumentTree } from "@/pages/documents/DocumentTree";
import { PointDetail, type DocumentPoint } from "@/pages/documents/PointDetail";

/** Runs `fn` once the page images under `root` are loaded (so the pages have their height); returns a cancel. */
const afterImages = (root: HTMLElement, fn: () => void) => {
  let cancelled = false;
  const pending = [...root.querySelectorAll("img")].filter((img) => !img.complete);
  void Promise.all(
    pending.map(
      (img) =>
        new Promise((done) => {
          img.addEventListener("load", done, { once: true });
          img.addEventListener("error", done, { once: true });
        }),
    ),
  ).then(() => {
    if (!cancelled) fn();
  });
  return () => {
    cancelled = true;
  };
};

/** `/documents/$slug`: document tree, the pages with their observation frames, the points rail. */
export const DocumentViewerPage = () => {
  const { slug } = useParams({ from: "/documents/$slug" });
  const { issue: selectedId, page: targetPage } = useSearch({ from: "/documents/$slug" });
  const navigate = useNavigate();
  const { state } = useStore();
  const doc = documentBySlug[slug];
  const pagesRef = useRef<HTMLDivElement>(null);
  const pan = useZoomPan(pagesRef, slug);

  // Open issues first, then by severity.
  const points: DocumentPoint[] = doc
    ? issuesOnDocument(doc)
        .map((issue) => ({ issue, marks: issue.docs.filter((obs) => doc.keys.includes(obs.k)) }))
        .sort(
          (a, b) =>
            Number(isOpen(b.issue, state.report, state)) - Number(isOpen(a.issue, state.report, state)) ||
            b.issue.g - a.issue.g,
        )
    : [];
  const selected = points.find((point) => point.issue.id === selectedId);
  // The observation clicked on the page: its evaluation is highlighted in the rail.
  const [focusId, setFocusId] = useState<string | undefined>();
  const select = (issueId: string | undefined, observationId?: string) => {
    setFocusId(observationId);
    navigate({ to: "/documents/$slug", params: { slug }, search: { issue: issueId }, replace: true });
  };

  useEffect(() => {
    const root = pagesRef.current;
    if (!selectedId || !root) return;
    // `?page=<key>` with an issue: its frame on that page first (`data-issue` is on its first frame of each page).
    return afterImages(root, () =>
      ((targetPage && root.querySelector(`[data-page="${targetPage}"] [data-issue="${selectedId}"]`)) ||
        root.querySelector(`[data-issue="${selectedId}"]`))
        ?.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" }),
    );
  }, [selectedId, slug, targetPage]);

  // `?page=<key>` (« Règles vérifiées » rule pop-up) with no issue frame to target: that page's top.
  useEffect(() => {
    const root = pagesRef.current;
    if (!targetPage || !root || (selectedId && root.querySelector(`[data-issue="${selectedId}"]`))) return;
    return afterImages(root, () => root.querySelector(`[data-page="${targetPage}"]`)?.scrollIntoView({ block: "start" }));
  }, [targetPage, selectedId, slug]);

  if (!doc || !doc.keys.length)
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-12">
        <p className="text-foreground">Ce document ne peut pas être ouvert.</p>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/project/documents">Documents analysés</Link>
        </Button>
      </main>
    );

  const row = documentRows(state).find((r) => r.slug === slug);

  return (
    <main className="flex h-[calc(100dvh-53px)] min-h-0 overflow-hidden">
      <DocumentTree current={slug} />
      <section className="flex min-w-panel-viewer flex-1 flex-col bg-muted">
        <header className="flex items-center gap-3 border-b border-border-subtle bg-card px-4 py-2">
          <Link to="/project/documents" className={backLinkClass}>
            <ChevronLeft aria-hidden="true" />
            Documents analysés
          </Link>
          <span className="truncate font-medium text-foreground-strong">{doc.name}</span>
          {row ? <DocumentState label={row.label} /> : null}
          <span className="ml-auto text-xs font-medium text-foreground">{plural(doc.keys.length, "page")}</span>
        </header>
        <div className="relative flex min-h-0 flex-1 flex-col">
        <div ref={pagesRef} {...pan.panHandlers} className={cn("flex-1 overflow-auto p-6 scrollbar-thin", pan.panClassName)}>
          <div
            className="mx-auto flex flex-col gap-6"
            style={{ width: `${pan.zoom * 100}%`, maxWidth: `${pan.zoom * 64}rem` }}
          >
            {doc.keys.map((key) => (
              <figure key={key} data-page={key} className="flex flex-col gap-1.5">
                <figcaption className="text-xs font-medium text-foreground">{pages[key].page}</figcaption>
                <div className="relative bg-card shadow-md">
                  <img src={pageSrc(key)} alt={`${doc.name}, ${pages[key].page}`} className="block w-full" draggable={false} />
                  {points.map((point, pointIndex) =>
                    point.marks
                      .filter((mark) => mark.k === key)
                      .map((mark, markIndex) => {
                        const isSelected = selectedId === point.issue.id;
                        const dimmed = selectedId && !isSelected;
                        const fixed = !isOpen(point.issue, state.report, state);
                        return (
                          <Tooltip key={`${point.issue.id}-${markIndex}`} delayDuration={150}>
                          <TooltipTrigger asChild>
                          <button
                            type="button"
                            data-issue={markIndex === 0 ? point.issue.id : undefined}
                            onClick={() => select(point.issue.id, mark.id)}
                            aria-label={`Risque ${pointIndex + 1} : ${point.issue.title}`}
                            className={cn(
                              "absolute cursor-pointer rounded-xs border-2 transition-opacity",
                              fixed ? FIXED_FRAME_CLASS : severityStyle(point.issue.g).frame,
                              isSelected && "border-[3px] ring-4 ring-primary-border",
                              isSelected && focusId === mark.id && "ring-primary",
                              dimmed && "opacity-35",
                            )}
                            style={{ left: `${mark.x}%`, top: `${mark.y}%`, width: `${mark.w}%`, height: `${mark.h}%` }}
                          >
                            <IssuePin
                              n={isSelected && mark.letter ? mark.letter : pointIndex + 1}
                              g={point.issue.g}
                              fixed={fixed}
                              className="absolute -top-2.5 -left-2.5"
                            />
                          </button>
                          </TooltipTrigger>
                          <TooltipContent side="right" align="start" className="w-80 flex-col items-stretch p-3 shadow-lg">
                            <MarkCard mark={mark} issueId={point.issue.id} />
                          </TooltipContent>
                          </Tooltip>
                        );
                      }),
                  )}
                </div>
              </figure>
            ))}
          </div>
        </div>
        <ZoomControls {...pan} className="absolute right-4 bottom-4" />
        </div>
      </section>
      <aside className="flex w-panel-eval shrink-0 flex-col overflow-y-auto border-l border-border-subtle bg-card scrollbar-thin">
        {selected ? (
          <ProofViewerProvider key={selected.issue.id} issue={selected.issue}>
            <PointDetail point={selected} doc={doc} focusId={focusId} onBack={() => select(undefined)} />
          </ProofViewerProvider>
        ) : (
          <>
            <header className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
              <SubTitle>Risques analysés sur ce document</SubTitle>
              <span className="text-xs font-medium text-foreground">
                {plural(points.filter((point) => isOpen(point.issue, state.report, state)).length, "risque ouvert", "risques ouverts")}
              </span>
            </header>
            {points.length ? (
              <ul className="flex flex-col p-1.5">
                {points.map((point, index) => {
                  const fixed = resolvedNote(point.issue, state.report, state);
                  return (
                    <li key={point.issue.id}>
                      <button
                        type="button"
                        onClick={() => select(point.issue.id)}
                        className="flex w-full cursor-pointer items-start gap-3 rounded-md px-2.5 py-2.5 text-left hover:bg-accent"
                      >
                        <IssuePin n={index + 1} g={point.issue.g} fixed={!!fixed} className="mt-0.5 shadow-none" />
                        <span className="flex min-w-0 flex-1 flex-col gap-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <RiskBadge g={point.issue.g} struck={!!fixed} />
                            <IssueProgress progress={issueProgress(point.issue, state)} fixed={fixed} />
                          </span>
                          <span className="text-sm font-medium text-foreground-strong">{point.issue.title}</span>
                          <span className="truncate text-xs font-medium text-foreground">
                            {[...new Set(point.marks.map((mark) => ruleById[mark.rule]?.t))].join(" · ")}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyState compact title="Aucun risque analysé sur ce document" />
            )}
          </>
        )}
      </aside>
    </main>
  );
};
