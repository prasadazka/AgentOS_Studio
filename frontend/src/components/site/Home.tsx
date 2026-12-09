"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import s from "./home.module.css";
import { BRAND } from "@/lib/brand";
import { BOOK_DEMO_HREF, SIGN_IN_HREF } from "./links";
import { Rules, SydiqaMark, prefersReducedMotion } from "./parts";
import WhatItIs from "./WhatItIs";
import Facts from "./Facts";
import HowItWorks from "./HowItWorks";
import RunDemo from "./RunDemo";
import Inside from "./Inside";
import UseCases from "./UseCases";

// The tagline (BRAND.tagline), set on two lines.
const HERO_LINES = ["AI Agents for Enterprise", "Business Acceleration"];
const HERO_WORD_COUNT = HERO_LINES.join(" ").split(/\s+/).length;

const NAV_LINKS = [
  { href: "#inside", label: "Product" },
  { href: "#how", label: "How it works" },
  { href: "#demo", label: "Demo" },
  { href: "#use-cases", label: "Use cases" },
];

type Stage = "film" | "ink" | "on";

/** When the intro film last played on this browser. */
const FILM_SEEN_KEY = "sydiqa.intro-seen";
const FILM_INTERVAL_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Whether the intro film plays on this visit:
 * - never with reduced motion;
 * - ?film=1 always plays it (demos, reviews); ?film=0 never does;
 * - otherwise once, then not again on this browser for 7 days;
 * - and not on data saver or a 3G-or-slower connection.
 */
function filmShouldPlay(): boolean {
  if (prefersReducedMotion()) return false;
  const forced = new URLSearchParams(window.location.search).get("film");
  if (forced === "1") return true;
  if (forced === "0") return false;
  try {
    const seen = Number(localStorage.getItem(FILM_SEEN_KEY) || 0);
    if (seen && Date.now() - seen < FILM_INTERVAL_MS) return false;
  } catch {
    // storage blocked: fall through and play
  }
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (conn?.saveData) return false;
  if (conn?.effectiveType && /(^|-)(2g|3g)$/.test(conn.effectiveType)) return false;
  return true;
}

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const filmRef = useRef<HTMLDivElement>(null);
  const done = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [stage, setStage] = useState<Stage>("film");
  const [inked, setInked] = useState(0);
  const [filmMounted, setFilmMounted] = useState(true);
  const [navDark, setNavDark] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const skipRef = useRef<(() => void) | null>(null);
  // Decided once per page load, so a re-run of the effect can't change its mind.
  const playFilm = useRef<boolean | null>(null);

  // While the film plays, the page under it can't be reached by keyboard or screen reader.
  useEffect(() => {
    if (mainRef.current) mainRef.current.inert = stage === "film" && filmMounted;
  }, [stage, filmMounted]);

  // The page the sheet becomes: the statement inks in, then the rest arrives.
  const showPage = useCallback((fast: boolean) => {
    if (done.current) return;
    done.current = true;
    const still = prefersReducedMotion();
    setStage("ink");
    document.body.style.overflow = "";
    window.scrollTo(0, 0);
    const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));
    later(() => setFilmMounted(false), 600);
    const step = still ? 0 : 75;
    const begin = fast ? 150 : 250;
    for (let i = 0; i < HERO_WORD_COUNT; i++) later(() => setInked(i + 1), begin + i * step);
    later(() => setStage("on"), begin + HERO_WORD_COUNT * step + 150);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const prev = {
      htmlBg: html.style.background,
      bodyBg: document.body.style.background,
      scroll: html.style.scrollBehavior,
    };
    html.style.background = "#F7F4E8";
    document.body.style.background = "#F7F4E8";
    if (!prefersReducedMotion()) html.style.scrollBehavior = "smooth";

    const film = filmRef.current;
    const video = videoRef.current;
    // callbacks from a torn-down mount (React re-mounts effects in development) must do nothing
    let alive = true;

    function detach() {
      window.removeEventListener("wheel", skip);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("touchstart", skip);
      film?.removeEventListener("click", skip);
      video?.removeEventListener("ended", onEnded);
      video?.removeEventListener("error", skip);
    }
    function skip(e?: Event) {
      if (!alive) return;
      // Tab moves to the "Skip intro" button instead of skipping straight away.
      if (e instanceof KeyboardEvent && e.key === "Tab") return;
      detach();
      showPage(true);
    }
    function onEnded() {
      if (!alive) return;
      detach();
      showPage(false);
    }

    skipRef.current = () => skip();

    if (playFilm.current === null) playFilm.current = !!video && filmShouldPlay();

    if (!video || !playFilm.current) {
      showPage(true);
    } else {
      try {
        localStorage.setItem(FILM_SEEN_KEY, String(Date.now()));
      } catch {
        // storage blocked: the film plays again next time
      }
      document.body.style.overflow = "hidden";
      // portrait cut on phones, lighter file on smaller screens; it ends on the page's own paper colour
      const portrait = window.innerWidth / window.innerHeight < 0.8;
      video.poster = portrait ? "/paper-hero/intro-poster-phone.jpg" : "/paper-hero/intro-poster.jpg";
      video.src = portrait
        ? "/paper-hero/intro-phone.mp4"
        : window.innerWidth * window.devicePixelRatio > 1700
          ? "/paper-hero/intro-1080p.mp4"
          : "/paper-hero/intro-720p.mp4";
      video.muted = true;
      video.addEventListener("ended", onEnded);
      video.addEventListener("error", skip);
      const p = video.play();
      if (p) p.catch(() => skip());
      // never leave anyone waiting on a slow load
      timers.current.push(
        setTimeout(() => {
          if (video.readyState < 2) skip();
        }, 4000)
      );
      // a click, tap, scroll or key press skips the film
      window.addEventListener("wheel", skip, { passive: true });
      window.addEventListener("keydown", skip);
      window.addEventListener("touchstart", skip, { passive: true });
      film?.addEventListener("click", skip);
    }

    const pending = timers.current;
    return () => {
      alive = false;
      skipRef.current = null;
      detach();
      pending.forEach(clearTimeout);
      timers.current = [];
      done.current = false;
      html.style.background = prev.htmlBg;
      document.body.style.background = prev.bodyBg;
      document.body.style.overflow = "";
      html.style.scrollBehavior = prev.scroll;
    };
  }, [showPage]);

  // Over the dark bands the nav turns to dark glass, so it stays legible.
  useEffect(() => {
    let raf = 0;
    const check = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = 46; // the nav's vertical centre
        const dark = Array.from(document.querySelectorAll("[data-nav='dark']")).some((el) => {
          const r = el.getBoundingClientRect();
          return r.top <= y && r.bottom >= y;
        });
        setNavDark(dark);
      });
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  // The statement starts faint under the film and inks in once the page shows.
  const mainClass = [s.grain, s.inking, stage === "on" ? s.pageOn : ""].join(" ");

  let w = 0;

  return (
    <div className={s.site}>
      {stage === "film" && filmMounted && (
        <button
          type="button"
          className={s.skipIntro}
          onClick={() => skipRef.current?.()}
        >
          Skip intro
        </button>
      )}
      {filmMounted && (
        <div ref={filmRef} className={`${s.film} ${stage !== "film" ? s.gone : ""}`} aria-hidden="true">
          <video ref={videoRef} muted playsInline preload="auto" />
        </div>
      )}
      <noscript>
        <style>{`.${s.film}{display:none}.${s.nav}{opacity:1;visibility:visible;pointer-events:auto;transform:translate(-50%,0)}.${s.later}{opacity:1;transform:none}.${s.w}{color:#0E0F12!important}.${s.sw}{color:#0E0F12}`}</style>
      </noscript>

      <nav
        className={`${s.nav} ${stage === "on" ? s.show : ""} ${navDark ? s.onDark : ""}`}
        aria-label="Main"
      >
        <Link className={s.brand} href="/" aria-label="Sydiqa home">
          <SydiqaMark />
          Sydiqa
        </Link>
        <div className={s.links}>
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </div>
        <div className={s.ctas}>
          <a className={`${s.btn} ${s.btnAmber}`} href={BOOK_DEMO_HREF}>
            Book a demo
          </a>
          <Link className={`${s.btn} ${s.btnDark}`} href={SIGN_IN_HREF}>
            Sign in
          </Link>
        </div>
      </nav>

      <main className={mainClass} ref={mainRef}>
        <section className={s.first} aria-label="Introduction">
          <Rules cols={[0.12, 0.5, 0.88]} rows={[0.16, 0.84]} />
          <div className={`${s.mono} ${s.eyebrow} ${s.later}`}>Sydiqa</div>
          <h1 className={s.statement}>
            {HERO_LINES.map((line) => (
              <span key={line} className={s.line}>
                {line.split(" ").map((word, i, arr) => {
                  const idx = w++;
                  return (
                    <span key={i}>
                      <span className={`${s.w} ${idx < inked ? s.inked : ""}`}>{word}</span>
                      {i < arr.length - 1 ? " " : ""}
                    </span>
                  );
                })}
              </span>
            ))}
          </h1>
          <p className={`${s.lead} ${s.later}`}>
            Sydiqa runs record-heavy workflows with AI agents, and stops for a person&rsquo;s
            approval at the steps you choose.
          </p>
          <div className={`${s.row} ${s.later} ${s.l2}`}>
            <a className={`${s.btn} ${s.btnAmber}`} href={BOOK_DEMO_HREF}>
              Book a demo
            </a>
            <a className={`${s.btn} ${s.btnGhost}`} href="#how">
              See how it works
            </a>
          </div>
        </section>

        <WhatItIs />
        <Facts />
        <HowItWorks />

        <section
          id="demo"
          data-nav="dark"
          className={`${s.demo} ${s.dark} ${s.curve} ${s.anchor}`}
          aria-labelledby="demo-title"
        >
          <div className={s.wrap}>
            <div className={s.sectionHead}>
              <div>
                <span className={`${s.mono} ${s.label}`}>Live demo</span>
                <h2 id="demo-title" className={s.h2}>
                  The run stops. You decide.
                </h2>
              </div>
              <p className={s.sectionLead}>
                A sample run of the groundwater-records workflow. Agents load the well records,
                clean them and map them to tables. Then the run waits for your approval.
              </p>
            </div>
            <RunDemo />
          </div>
        </section>

        <Inside />
        <UseCases />

        <section
          data-nav="dark"
          className={`${s.close} ${s.dark} ${s.curve}`}
          aria-labelledby="close-title"
        >
          <div className={s.wrap}>
            <h2 id="close-title" className={s.h2}>
              Put a person on the decisions that matter.
            </h2>
            <div className={s.row}>
              <a className={`${s.btn} ${s.btnAmber} ${s.btnLg}`} href={BOOK_DEMO_HREF}>
                Book a demo
              </a>
              <Link className={`${s.btn} ${s.btnGhost} ${s.btnLg}`} href={SIGN_IN_HREF}>
                Sign in
              </Link>
            </div>

            <footer className={s.foot}>
              <div>
                <div className={s.brand}>
                  <SydiqaMark />
                  Sydiqa
                </div>
                <p>{BRAND.tagline}</p>
              </div>
              <div>
                <h4 className={s.mono}>Product</h4>
                <ul>
                  <li>
                    <a href="#how">How it works</a>
                  </li>
                  <li>
                    <a href="#demo">Live demo</a>
                  </li>
                  <li>
                    <a href="#inside">What&rsquo;s inside</a>
                  </li>
                  <li>
                    <a href="#use-cases">Use cases</a>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className={s.mono}>Get started</h4>
                <ul>
                  <li>
                    <a href={BOOK_DEMO_HREF}>Book a demo</a>
                  </li>
                  <li>
                    <Link href={SIGN_IN_HREF}>Sign in</Link>
                  </li>
                </ul>
              </div>
            </footer>
            <div className={`${s.legal} ${s.mono}`}>
              <span>© 2026 Sydiqa</span>
              <span>sydiqa.com</span>
            </div>
          </div>
          <div className={s.wordmark} aria-hidden="true">
            Sydiqa
          </div>
        </section>
      </main>
    </div>
  );
}
