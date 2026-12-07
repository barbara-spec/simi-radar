import { useEffect } from "react";

/** Set by the browser's back / forward buttons: the router then restores the previous position, and the hash target must not move it. */
let fromHistory = false;
if (typeof window !== "undefined") window.addEventListener("popstate", () => (fromHistory = true));
import { useLocation } from "@tanstack/react-router";

/**
 * Lands on a precise place of a page from a link with a hash (the inbox's action buttons):
 * the element marked `data-hash="<hash>"` scrolls to the middle of the screen and flashes once,
 * and the field marked `data-hash-focus="<hash>"` gets the focus (e.g. the comment box for « Reply »).
 * Used once, in the root layout.
 */
export function useHashTarget() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (fromHistory) {
      fromHistory = false;
      return;
    }
    if (!hash) return;
    // With a hash, the router keeps the previous page's scroll (it looks for an element whose id is the hash):
    // start from the top, then land on the target.
    window.scrollTo({ top: 0 });
    // Wait for the page's entrance animation and the router's scroll reset, then look for the target
    // until the page has rendered it (up to ~2 s).
    let timer = 0;
    let tries = 0;
    const land = () => {
      const target = document.querySelector<HTMLElement>(`[data-hash="${hash}"]`);
      if (!target) {
        if (++tries < 20) timer = window.setTimeout(land, 100);
        return;
      }
      // Centred when it fits on screen, else its top at the top (a tall section must not open cut off).
      const block = target.getBoundingClientRect().height < window.innerHeight - 48 ? "center" : "start";
      target.scrollIntoView({ block, behavior: "smooth" });
      // A page transition can cancel the smooth scroll: land there directly if it did not move.
      window.setTimeout(() => {
        const { top, bottom } = target.getBoundingClientRect();
        if (top < 0 || (block === "center" && bottom > window.innerHeight) || (block === "start" && top > 48))
          target.scrollIntoView({ block });
      }, 600);
      target.dataset.flash = "";
      window.setTimeout(() => delete target.dataset.flash, 1600);
      document.querySelector<HTMLElement>(`[data-hash-focus="${hash}"]`)?.focus({ preventScroll: true });
    };
    timer = window.setTimeout(land, 350);
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);
}
