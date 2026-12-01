"use client";

import { useEffect, useRef, useState } from "react";
import s from "./home.module.css";

// The mark lives with the brand, so the site and the app share one drawing.
export { SydiqaMark } from "@/components/brand/SydiqaMark";

/** Faint ruled lines with + markers where they cross. Positions are fractions of the box. */
export function Rules({
  cols,
  rows = [],
  className,
}: {
  cols: number[];
  rows?: number[];
  className?: string;
}) {
  return (
    <div className={`${s.rules} ${className ?? ""}`} aria-hidden="true">
      {cols.map((x) => (
        <i key={`v${x}`} className={s.v} style={{ left: `${x * 100}%` }} />
      ))}
      {rows.map((y) => (
        <i key={`h${y}`} className={s.h} style={{ top: `${y * 100}%` }} />
      ))}
      {cols.flatMap((x) =>
        rows.map((y) => (
          <b key={`p${x}-${y}`} style={{ left: `${x * 100}%`, top: `${y * 100}%` }}>
            +
          </b>
        ))
      )}
    </div>
  );
}

/** True once the element has scrolled into view (and stays true). */
export function useInView<T extends Element>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (!("IntersectionObserver" in window)) {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen, threshold]);

  return [ref, seen] as const;
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Desktop with a mouse and motion allowed: the only place scroll drives an effect. */
export const SCROLL_FX_QUERY =
  "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
