import { useEffect, useRef, useState } from "react";

/**
 * One scroll-progress source for the whole landing narrative.
 *
 * - Reads the document's real scroll position on `requestAnimationFrame`.
 * - Reports a 0..1 progress for the whole page, plus a smoothed value for
 *   anything that should not jitter on a trackpad.
 * - Never scrolls, snaps or locks the page: it only observes. Stopping the
 *   scroll freezes the value; scrolling up decreases it. Nothing here starts
 *   until the user actually scrolls, and a refresh at the top is progress 0.
 * - Honors reduced motion by pinning progress to 0 and exposing `reduced`.
 */

export interface ScrollNarrative {
  /** Raw 0..1 progress of the document scroll. */
  progress: number;
  /** Eased copy of `progress`, for visuals that should feel continuous. */
  smooth: number;
  /** True while the user has moved past the very top. */
  started: boolean;
  /** True when reduced motion is requested (pieces stay assembled). */
  reduced: boolean;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export function useScrollNarrative(reduced: boolean): ScrollNarrative {
  const [state, setState] = useState<ScrollNarrative>({
    progress: 0,
    smooth: 0,
    started: false,
    reduced,
  });
  const smoothRef = useRef(0);
  const rawRef = useRef(0);

  useEffect(() => {
    if (reduced) {
      setState({ progress: 0, smooth: 0, started: false, reduced: true });
      return;
    }

    let raf = 0;
    let last = -1;
    let running = false;

    const measure = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      rawRef.current = clamp01(window.scrollY / max);
    };

    const tick = () => {
      // Ease toward the raw value; stop the loop once settled so an idle page
      // costs nothing. A scroll event restarts it.
      const target = rawRef.current;
      smoothRef.current += (target - smoothRef.current) * 0.16;
      if (Math.abs(target - smoothRef.current) < 0.0004) {
        smoothRef.current = target;
      }
      const progress = Math.round(rawRef.current * 10000) / 10000;
      const smooth = Math.round(smoothRef.current * 10000) / 10000;
      if (progress !== last) {
        last = progress;
        setState({
          progress,
          smooth,
          started: progress > 0.001,
          reduced: false,
        });
      } else if (Math.abs(target - smoothRef.current) >= 0.0004) {
        setState((s) => ({ ...s, smooth }));
      }

      if (Math.abs(target - smoothRef.current) >= 0.0004) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const wake = () => {
      measure();
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };

    measure();
    // Seed the first value without animating.
    smoothRef.current = rawRef.current;
    setState({
      progress: rawRef.current,
      smooth: rawRef.current,
      started: rawRef.current > 0.001,
      reduced: false,
    });

    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, [reduced]);

  return state;
}


