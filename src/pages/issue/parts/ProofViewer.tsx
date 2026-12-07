import { createContext, use, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { Button } from "@repo/ui/components/button";
import { Dialog, DialogContent, DialogTitle } from "@repo/ui/components/dialog";
import { documentByPageKey, pages, type Issue, type Observation } from "@/shared/data";
import { IssuePin, TYPE } from "@/shared/ui";
import { ObservationCrop, ObservationImage, observationText } from "@/pages/issue/parts/ObservationCrop";
import { useZoomPan, ZoomControls } from "@/shared/components/ZoomPan";
import { ObservationOpenerContext } from "@/pages/issue/parts/ReasoningText";

/** Name of a proof's document, and its page. */
export const proofDocument = (obs: Pick<Observation, "k">) => documentByPageKey[obs.k]?.name ?? pages[obs.k]?.name ?? "";
export const proofPage = (obs: Pick<Observation, "k">) => pages[obs.k]?.page ?? "";

/** Opens the proof viewer on a proof (its index in the issue). */
const ProofViewerContext = createContext<((index: number) => void) | null>(null);
export const useProofViewer = () => use(ProofViewerContext);

/** One proof viewer for everything inside: the proof tiles of the cards and the proof chips of the reasoning. */
export const ProofViewerProvider = ({
  issue,
  docLinks = true,
  children,
}: {
  issue: Issue;
  docLinks?: boolean;
  children?: ReactNode;
}) => {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <ProofViewerContext value={setIndex}>
      <ObservationOpenerContext value={setIndex}>
        {children}
        <ProofViewer issue={issue} index={index} onChange={setIndex} docLinks={docLinks} />
      </ObservationOpenerContext>
    </ProofViewerContext>
  );
};

/**
 * Full-screen proof viewer: every proof of the issue grouped by document on the left, the page with the highlight,
 * the caption and the quoted words on the right, Previous / Next, and « Open the full document ».
 */
const ProofViewer = ({
  issue,
  index,
  onChange,
  docLinks,
}: {
  issue: Issue;
  index: number | null;
  onChange: (index: number | null) => void;
  docLinks: boolean;
}) => {
  const total = issue.docs.length;
  const stageRef = useRef<HTMLDivElement>(null);
  const pan = useZoomPan(stageRef, index);
  const obs = index === null ? undefined : issue.docs[index];
  const doc = obs ? documentByPageKey[obs.k] : undefined;
  const finding = obs ? issue.findings.find((f) => f.id === obs.finding) : undefined;
  const goTo = (next: number) => index !== null && onChange(Math.max(0, Math.min(next, total - 1)));

  const byDocument = new Map<string, Observation[]>();
  issue.docs.forEach((proof) => {
    const name = proofDocument(proof);
    byDocument.set(name, [...(byDocument.get(name) ?? []), proof]);
  });

  useEffect(() => {
    if (index === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") goTo(index + 1);
      if (event.key === "ArrowLeft") goTo(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <Dialog open={index !== null} onOpenChange={(open) => !open && onChange(null)}>
      <DialogContent
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="top-0 left-0 flex h-dvh max-h-none w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 bg-background p-0 sm:max-w-none"
      >
        <header className="flex items-center gap-3 border-b border-border px-4 py-3 pr-14 sm:px-6">
          <DialogTitle className={cn(TYPE.section, "truncate")}>{issue.title}</DialogTitle>
        </header>
        {obs ? (
          <div className="flex min-h-0 flex-1 overflow-hidden max-lg:flex-col max-lg:overflow-y-auto">
            <nav
              aria-label="Preuves"
              className="flex shrink-0 flex-col gap-5 overflow-y-auto border-border px-4 py-4 scrollbar-thin max-lg:order-last max-lg:border-t lg:w-64 lg:border-r"
            >
              {[...byDocument].map(([name, proofs]) => (
                <section key={name} className="flex flex-col gap-2">
                  <span className={TYPE.sub}>{name}</span>
                  <ul className="flex flex-col gap-1.5">
                    {proofs.map((proof) => {
                      const n = issue.docs.indexOf(proof);
                      return (
                        <li key={proof.id}>
                          <button
                            type="button"
                            onClick={() => onChange(n)}
                            aria-label={`Preuve ${proof.letter}`}
                            aria-current={n === index ? "true" : undefined}
                            className={cn(
                              "flex w-full cursor-pointer items-start gap-2.5 rounded-md p-1 text-left hover:bg-accent",
                              n === index && "bg-primary-tint hover:bg-primary-tint",
                            )}
                          >
                            <span
                              className={cn(
                                "relative block h-16 w-20 shrink-0 overflow-hidden rounded-sm bg-card ring-1 ring-border-subtle",
                                n === index && "ring-2 ring-primary",
                              )}
                            >
                              <ObservationCrop e={proof} issue={issue} />
                            </span>
                            <span className="line-clamp-4 text-xs leading-snug font-medium text-foreground-strong">
                              {observationText(proof)}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </nav>
            <div className="relative flex min-w-0 flex-col max-lg:flex-none lg:flex-1">
              <div
                ref={stageRef}
                {...pan.panHandlers}
                className={cn("flex flex-1 overflow-auto bg-muted p-4 scrollbar-thin", pan.panClassName)}
              >
                <ObservationImage
                  e={obs}
                  issue={issue}
                  imgClassName="w-auto max-w-none bg-card shadow-md"
                  className="mx-auto shrink-0 self-start"
                  imgStyle={
                    pan.zoom === 1
                      ? { maxHeight: "calc(100dvh - 10rem)", maxWidth: "100%" }
                      : { height: `calc((100dvh - 10rem) * ${pan.zoom})` }
                  }
                  thick
                />
              </div>
              <ZoomControls {...pan} className="absolute right-4 bottom-4" />
            </div>
            <aside className="flex w-full shrink-0 flex-col gap-4 px-4 py-5 sm:px-6 lg:w-96 lg:overflow-y-auto">
              <span className="flex items-center gap-2">
                <IssuePin n={obs.letter} g={issue.g} className="shadow-none" />
                <span className={TYPE.item}>{proofDocument(obs)}</span>
              </span>
              <span className={TYPE.small}>{proofPage(obs)}</span>
              {finding ? <span className={TYPE.sub}>{finding.title}</span> : null}
              {obs.note ? <p className={TYPE.body}>{obs.note}</p> : null}
              {obs.quote ? (
                <blockquote className="border-l-2 border-border-strong pl-3 text-base leading-relaxed font-medium text-foreground-strong italic">
                  « {obs.quote} »
                </blockquote>
              ) : null}
              {doc?.slug && docLinks ? (
                <Button asChild variant="outline" className="self-start">
                  <Link to="/documents/$slug" params={{ slug: doc.slug }} search={{ issue: issue.id }}>
                    <ExternalLink aria-hidden="true" />
                    Ouvrir le document complet
                  </Link>
                </Button>
              ) : null}
            </aside>
          </div>
        ) : null}
        {obs && index !== null ? (
          <footer className="flex items-center justify-end gap-3 border-t border-border px-4 py-3 sm:px-6">
            <span className="text-sm font-medium text-foreground tabular-nums">
              {index + 1} sur {total}
            </span>
            <Button variant="outline" disabled={index === 0} onClick={() => goTo(index - 1)}>
              <ChevronLeft aria-hidden="true" />
              Précédent
            </Button>
            <Button disabled={index === total - 1} onClick={() => goTo(index + 1)}>
              Suivant
              <ChevronRight aria-hidden="true" />
            </Button>
          </footer>
        ) : null}
      </DialogContent>
    </Dialog>
  );
};
