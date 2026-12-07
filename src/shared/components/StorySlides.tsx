import { useEffect, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { cn } from "@repo/ui/lib/utils";

export type StorySlidesProps = {
  slides: ReactNode[];
  onDone: () => void;
  doneLabel: ReactNode;
  /** Dark full-screen story with drifting glows. */
  immersive?: boolean;
  /** Background class of the main glow, per slide. */
  glows?: string[];
};

/** Full-screen story: progress bars, click (left third back, rest next) or arrow keys, « Skip » always visible. */
export const StorySlides = ({ slides, onDone, doneLabel, immersive, glows }: StorySlidesProps) => {
  const [index, setIndex] = useState(0);
  const last = index === slides.length - 1;
  const goTo = (next: number) => {
    if (next >= slides.length) onDone();
    else setIndex(Math.max(0, next));
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") goTo(index + 1);
      if (event.key === "ArrowLeft") goTo(index - 1);
      if (event.key === "Escape") onDone();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div
      className={cn(
        "story fixed inset-0 z-modal flex flex-col overflow-hidden bg-background text-foreground",
        immersive && "dark",
      )}
    >
      {immersive ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <span
            className={cn(
              "absolute -top-1/4 -left-1/6 size-[44rem] animate-story-drift rounded-full opacity-35 blur-[120px] transition-colors duration-[1200ms]",
              glows?.[index] ?? "bg-primary",
            )}
          />
          <span className="absolute -right-1/6 -bottom-1/3 size-[36rem] animate-story-drift-slow rounded-full bg-primary opacity-20 blur-[120px]" />
        </div>
      ) : null}
      <header className="relative z-20 flex items-center gap-4 px-6 pt-5 pb-3">
        <div className="flex flex-1 gap-1.5" aria-hidden="true">
          {slides.map((_, slide) => (
            <span key={slide} className="h-1 flex-1 overflow-hidden rounded-full bg-border">
              {slide < index ? <span className="block h-full bg-foreground-strong" /> : null}
              {slide === index ? (
                <span key={index} className="block h-full origin-left animate-story-pace bg-foreground-strong" />
              ) : null}
            </span>
          ))}
        </div>
        <span className="text-sm font-medium text-foreground tabular-nums">
          {index + 1} / {slides.length}
        </span>
        <Button variant="outline" size="sm" onClick={onDone}>
          <X aria-hidden="true" />
          Passer
        </Button>
      </header>
      <div className="relative flex min-h-0 flex-1">
        <button
          type="button"
          aria-label="Diapositive précédente"
          onClick={() => goTo(index - 1)}
          className="absolute inset-y-0 left-0 z-0 w-1/3 cursor-w-resize"
        />
        <button
          type="button"
          aria-label="Diapositive suivante"
          onClick={() => goTo(index + 1)}
          className="absolute inset-y-0 right-0 z-0 w-2/3 cursor-e-resize"
        />
        <div
          key={index}
          className="pointer-events-none relative z-10 mx-auto flex w-full max-w-4xl animate-enter-up flex-col justify-center overflow-y-auto px-6 py-8 [&_a]:pointer-events-auto [&_button]:pointer-events-auto"
        >
          {slides[index]}
        </div>
      </div>
      <footer className="relative z-20 flex justify-end px-6 pb-6">
        <Button size="lg" onClick={() => goTo(index + 1)}>
          {last ? doneLabel : "Suivant"}
        </Button>
      </footer>
    </div>
  );
};
