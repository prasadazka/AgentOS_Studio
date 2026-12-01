"use client";

import { useEffect, useRef, useState } from "react";
import s from "./home.module.css";
import { Rules, SCROLL_FX_QUERY, prefersReducedMotion } from "./parts";

const TEXT =
  "Sydiqa is a workspace where AI agents do the record work: loading files, cleaning data, mapping it to your tables. Each run stops at the steps you mark, until a person decides.";
const WORDS = TEXT.split(" ");

/**
 * The statement of what Sydiqa is. On a desktop the words ink in as you
 * scroll; on phones and tablets they ink in on their own once the statement
 * is on screen; with reduced motion they are simply there.
 */
export default function WhatItIs() {
  const ref = useRef<HTMLElement>(null);
  const [lit, setLit] = useState(0);

  useEffect(() => {
    const found = ref.current;
    if (!found) return;
    const el: HTMLElement = found;

    if (prefersReducedMotion()) {
      setLit(WORDS.length);
      return;
    }

    const scrollFx = window.matchMedia(SCROLL_FX_QUERY);
    let raf = 0;
    let timer: ReturnType<typeof setInterval> | undefined;
    let io: IntersectionObserver | undefined;

    function onScroll() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const travel = el.offsetHeight - window.innerHeight;
        const p = travel > 0 ? Math.min(Math.max(-r.top / travel, 0), 1) : 1;
        // finish a little before the hold ends, so the full sentence sits for a beat
        setLit(Math.min(WORDS.length, Math.round(p * WORDS.length * 1.3)));
      });
    }

    function startTimed() {
      io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io?.disconnect();
          let n = 0;
          timer = setInterval(() => {
            n += 1;
            setLit(n);
            if (n >= WORDS.length && timer) clearInterval(timer);
          }, 55);
        },
        { threshold: 0.45 }
      );
      io.observe(el);
    }

    function setup() {
      window.removeEventListener("scroll", onScroll);
      io?.disconnect();
      if (timer) clearInterval(timer);
      if (scrollFx.matches) {
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
      } else {
        startTimed();
      }
    }

    setup();
    scrollFx.addEventListener("change", setup);
    return () => {
      scrollFx.removeEventListener("change", setup);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      io?.disconnect();
      if (timer) clearInterval(timer);
    };
  }, []);

  return (
    <section ref={ref} className={s.say} aria-labelledby="what-label">
      <div className={s.sayStick}>
        <Rules cols={[0.12, 0.88]} />
        <span id="what-label" className={`${s.mono} ${s.label}`}>
          What Sydiqa is
        </span>
        <p className={s.sayText}>
          <span className={s.srOnly}>{TEXT}</span>
          <span aria-hidden="true">
            {WORDS.map((w, i) => (
              <span key={i} className={`${s.sw} ${i < lit ? s.on : ""}`}>
                {w}
                {i < WORDS.length - 1 ? " " : ""}
              </span>
            ))}
          </span>
        </p>
      </div>
    </section>
  );
}
