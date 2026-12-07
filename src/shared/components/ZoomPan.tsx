import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { Maximize2, Minus, Plus } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { IconButton } from "@/shared/components/IconButton";

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
const STEP = 1.25;
const clamp = (zoom: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));

/**
 * Zoom and pan for a scroll container whose content is sized from `zoom` (the caller scales its width or height).
 * Ctrl/⌘ + wheel or a trackpad pinch zooms around the cursor; plain wheel still scrolls; dragging pans once zoomed in.
 * A drag never counts as a click on the frames below it. `resetKey` brings the zoom back to 100 %.
 */
export const useZoomPan = (ref: RefObject<HTMLElement | null>, resetKey?: unknown) => {
  const [zoom, setZoomState] = useState(1);
  const anchor = useRef<{ ratio: number; x: number; y: number; left: number; top: number } | null>(null);
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  /** Zooms to `next`, keeping the point (x, y) of the container (its center by default) where it is. */
  const zoomTo = (next: number, x?: number, y?: number) => {
    const el = ref.current;
    const target = clamp(next);
    if (!el || target === zoomRef.current) return;
    anchor.current = {
      ratio: target / zoomRef.current,
      x: x ?? el.clientWidth / 2,
      y: y ?? el.clientHeight / 2,
      left: el.scrollLeft,
      top: el.scrollTop,
    };
    setZoomState(target);
  };

  useEffect(() => {
    anchor.current = null;
    setZoomState(1);
  }, [resetKey]);

  useLayoutEffect(() => {
    const el = ref.current;
    const a = anchor.current;
    if (!el || !a) return;
    anchor.current = null;
    el.scrollLeft = (a.left + a.x) * a.ratio - a.x;
    el.scrollTop = (a.top + a.y) * a.ratio - a.y;
  }, [zoom, ref]);

  // Ctrl/⌘ + wheel (and trackpad pinch, sent as ctrl + wheel) zooms; needs a non-passive listener.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const box = el.getBoundingClientRect();
      zoomTo(zoomRef.current * Math.exp(-event.deltaY * 0.01), event.clientX - box.left, event.clientY - box.top);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  });

  // Drag to pan once zoomed in.
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null);
  const [panning, setPanning] = useState(false);
  const zoomed = zoom > MIN_ZOOM;
  const panHandlers = {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      const el = ref.current;
      if (!el || !zoomed || event.button !== 0) return;
      drag.current = { x: event.clientX, y: event.clientY, left: el.scrollLeft, top: el.scrollTop, moved: false };
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      const el = ref.current;
      const d = drag.current;
      if (!el || !d) return;
      const dx = event.clientX - d.x;
      const dy = event.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) < 4) return;
      if (!d.moved) {
        d.moved = true;
        el.setPointerCapture(event.pointerId);
        setPanning(true);
      }
      el.scrollLeft = d.left - dx;
      el.scrollTop = d.top - dy;
    },
    onPointerUp: () => {
      setPanning(false);
      // Keep `moved` until the click that follows the release has been swallowed.
      setTimeout(() => (drag.current = null));
    },
    onClickCapture: (event: React.MouseEvent<HTMLElement>) => {
      if (drag.current?.moved) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
  };

  return {
    zoom,
    zoomIn: () => zoomTo(zoomRef.current * STEP),
    zoomOut: () => zoomTo(zoomRef.current / STEP),
    reset: () => zoomTo(MIN_ZOOM),
    panHandlers,
    panClassName: cn(zoomed && "cursor-grab select-none", panning && "cursor-grabbing [&_*]:cursor-grabbing"),
  };
};

/** Zoom out, level, zoom in, back to 100 %: a small floating bar. */
export const ZoomControls = ({
  zoom,
  zoomIn,
  zoomOut,
  reset,
  className,
}: Pick<ReturnType<typeof useZoomPan>, "zoom" | "zoomIn" | "zoomOut" | "reset"> & { className?: string }) => (
  <div
    className={cn(
      "flex items-center gap-0.5 rounded-lg bg-card p-1 shadow-md ring-1 ring-border-subtle",
      className,
    )}
  >
    <IconButton label="Zoom arrière" icon={<Minus />} onClick={zoomOut} disabled={zoom <= MIN_ZOOM} />
    <span className="w-11 text-center text-xs font-medium text-foreground tabular-nums">{Math.round(zoom * 100)} %</span>
    <IconButton label="Zoom avant" icon={<Plus />} onClick={zoomIn} disabled={zoom >= MAX_ZOOM} />
    <IconButton label="Taille d'origine" icon={<Maximize2 />} onClick={reset} disabled={zoom <= MIN_ZOOM} />
  </div>
);
