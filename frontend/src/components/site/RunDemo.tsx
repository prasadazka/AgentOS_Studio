"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  FileOutput,
  Flag,
  RotateCcw,
  ScanSearch,
  Sparkles,
  TableProperties,
  Upload,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import r from "./run-demo.module.css";
import { SCROLL_FX_QUERY, prefersReducedMotion, useInView } from "./parts";

/*
 * A sample run of the groundwater-records workflow (backend/seed_gwdb_workflow.py):
 * the same steps, agent, tools and export file name. Row counts and timings are
 * sample figures, and the window says so.
 */

type Kind = "start" | "agent" | "approval" | "end";

interface Step {
  id: string;
  title: string;
  sub: string;
  kind: Kind;
  icon: LucideIcon;
  took?: string;
}

const STEPS: Step[] = [
  { id: "start", title: "Upload & Configure", sub: "Start · WellMain.txt", kind: "start", icon: Upload },
  { id: "load", title: "Load & Profile", sub: "Agent · 5 tools", kind: "agent", icon: ScanSearch, took: "4.1s" },
  { id: "clean", title: "Clean Data", sub: "Agent · 6 tools", kind: "agent", icon: Sparkles, took: "12.6s" },
  { id: "schema", title: "Apply Schema", sub: "Agent · dry run", kind: "agent", icon: TableProperties, took: "7.9s" },
  { id: "review", title: "Review & Approve", sub: "Approval · you", kind: "approval", icon: UserCheck },
  { id: "export", title: "Export Data", sub: "Agent · after approval", kind: "agent", icon: FileOutput, took: "3.2s" },
  { id: "end", title: "Done", sub: "End", kind: "end", icon: Flag },
];
const REVIEW = 4;
const LAST = STEPS.length - 1;

type Phase = "idle" | "running" | "waiting" | "finishing" | "done" | "rejected";
type Status = "todo" | "active" | "done" | "waiting" | "approved" | "rejected";

/** How long each step stays lit before the next one starts (ms). */
const RUN_BEATS = [450, 1250, 1450, 1250];

function statusOf(i: number, cursor: number, phase: Phase): Status {
  if (phase === "idle") return "todo";
  if (i === REVIEW) {
    if (phase === "rejected") return "rejected";
    if (cursor > REVIEW) return "approved";
    if (cursor === REVIEW) return "waiting";
    return "todo";
  }
  if (i < cursor) return "done";
  if (i === cursor) return phase === "done" ? "done" : "active";
  return "todo";
}

function badgeOf(step: Step, status: Status, decidedAt: string): string | null {
  switch (status) {
    case "active":
      return "Running";
    case "waiting":
      return "Waiting";
    case "approved":
      return `Approved ${decidedAt}`;
    case "rejected":
      return `Rejected ${decidedAt}`;
    case "done":
      if (step.kind === "start") return "Started";
      if (step.kind === "end") return "Completed";
      return step.took ?? "Done";
    default:
      return null;
  }
}

const PILL: Record<Phase, { text: string; tone: string }> = {
  idle: { text: "Ready", tone: r.pIdle },
  running: { text: "Running", tone: r.pRun },
  waiting: { text: "Paused for approval", tone: r.pWait },
  finishing: { text: "Running", tone: r.pRun },
  done: { text: "Completed", tone: r.pDone },
  rejected: { text: "Rejected", tone: r.pNo },
};

function clock(): string {
  return new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export default function RunDemo() {
  const [winRef, inView] = useInView<HTMLDivElement>(0.4);
  // Desktop with a mouse: the steps follow the scroll until the run waits for you.
  const scrollDriven = useRef(false);
  useEffect(() => {
    const el = winRef.current;
    if (!el || !window.matchMedia(SCROLL_FX_QUERY).matches) return;
    scrollDriven.current = true;
    let reached = -1;
    let raf = 0;
    function onScroll() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight;
        // from the window's top at 85% of the screen to its top at 25%
        const p = Math.min(Math.max((vh * 0.85 - r.top) / (vh * 0.6), 0), 1);
        const c = Math.min(REVIEW, Math.floor(p * (REVIEW + 0.999)));
        if (p <= 0 || c <= reached) return;
        reached = c;
        setCursor(c);
        setPhase(c >= REVIEW ? "waiting" : "running");
        if (c >= REVIEW) window.removeEventListener("scroll", onScroll);
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [phase, setPhase] = useState<Phase>("idle");
  const [cursor, setCursor] = useState(-1);
  const [decidedAt, setDecidedAt] = useState("");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const approveRef = useRef<HTMLButtonElement>(null);
  const replayRef = useRef<HTMLButtonElement>(null);
  const focusNext = useRef<"approve" | "replay" | null>(null);

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const start = useCallback(() => {
    clear();
    setDecidedAt("");
    if (prefersReducedMotion()) {
      setCursor(REVIEW);
      setPhase("waiting");
      return;
    }
    setPhase("running");
    setCursor(0);
    let t = 0;
    RUN_BEATS.forEach((beat, i) => {
      t += beat;
      later(() => {
        setCursor(i + 1);
        if (i + 1 === REVIEW) setPhase("waiting");
      }, t);
    });
  }, []);

  useEffect(() => {
    if (inView && phase === "idle" && !scrollDriven.current) start();
  }, [inView, phase, start]);

  useEffect(() => clear, []);

  // keep keyboard users with the run: after a decision or a replay, focus the next control
  useEffect(() => {
    if (focusNext.current === "replay" && (phase === "done" || phase === "rejected")) {
      replayRef.current?.focus({ preventScroll: true });
      focusNext.current = null;
    }
    if (focusNext.current === "approve" && phase === "waiting") {
      approveRef.current?.focus({ preventScroll: true });
      focusNext.current = null;
    }
  }, [phase]);

  function approve() {
    if (phase !== "waiting") return;
    const keyboard = document.activeElement === approveRef.current;
    setDecidedAt(clock());
    setCursor(REVIEW + 1);
    if (keyboard) focusNext.current = "replay";
    if (prefersReducedMotion()) {
      setCursor(LAST);
      setPhase("done");
      return;
    }
    setPhase("finishing");
    later(() => setCursor(LAST), 1300);
    later(() => setPhase("done"), 1750);
  }

  function replay() {
    focusNext.current = "approve";
    start();
  }

  const waiting = phase === "waiting";
  const decided = phase === "finishing" || phase === "done" || phase === "rejected";
  const ended = phase === "done" || phase === "rejected";
  const pill = PILL[phase];

  return (
    <div className={r.stage}>
      <div ref={winRef} className={r.window}>
        <div className={r.bar}>
          <span className={r.title}>
            GWDB Data Cleaning &amp; Export <span className={r.sep}>·</span> Sample run
          </span>
          <span className={`${r.pill} ${pill.tone}`} role="status" aria-live="polite">
            {pill.text}
          </span>
        </div>

        <div className={r.canvas}>
          <ol className={r.flow} aria-label="Workflow steps">
            {STEPS.map((step, i) => {
              const status = statusOf(i, cursor, phase);
              const badge = badgeOf(step, status, decidedAt);
              const linkIn = i === 0 ? null : statusOf(i - 1, cursor, phase);
              const Icon = step.icon;
              return (
                <li
                  key={step.id}
                  className={r.step}
                  data-status={status}
                  data-kind={step.kind}
                  data-link={
                    linkIn === null
                      ? undefined
                      : status === "waiting"
                        ? "waiting"
                        : linkIn === "done" || linkIn === "approved"
                          ? "done"
                          : "todo"
                  }
                >
                  <div className={r.node}>
                    {badge && <span className={r.badge}>{badge}</span>}
                    <span className={r.icon}>
                      <Icon strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span className={r.text}>
                      <b>{step.title}</b>
                      <small>{step.sub}</small>
                    </span>
                    <span className={r.srOnly}>{badge ? `: ${badge}` : ": not started"}</span>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className={r.cards}>
            {/* the run record: appears when the run has a decision */}
            <section
              className={`${r.card} ${r.record} ${decided ? r.cardIn : ""}`}
              aria-label="Run record"
              aria-hidden={!decided}
            >
              <div className={r.cardHead}>
                <span className={r.mono}>Run record</span>
                <span className={`${r.pill} ${phase === "rejected" ? r.pNo : r.pDone}`}>Saved</span>
              </div>
              <ul className={r.lines}>
                <li>
                  <span>✓ Load &amp; Profile</span>
                  <span>4.1s</span>
                </li>
                <li>
                  <span>✓ Clean Data · 6 tools</span>
                  <span>12.6s</span>
                </li>
                <li>
                  <span>✓ Apply Schema · dry run</span>
                  <span>7.9s</span>
                </li>
                {phase === "rejected" ? (
                  <li className={r.no}>
                    <span>✕ Rejected</span>
                    <span>{decidedAt}</span>
                  </li>
                ) : (
                  <li className={r.yes}>
                    <span>✓ Approved</span>
                    <span>{decidedAt}</span>
                  </li>
                )}
                {phase !== "rejected" && (
                  <li className={cursor >= LAST ? undefined : r.pending}>
                    <span>{cursor >= LAST ? "✓" : "…"} Export Data</span>
                    <span>{cursor >= LAST ? "3.2s" : "running"}</span>
                  </li>
                )}
              </ul>
              <p className={r.files}>
                {phase === "rejected"
                  ? "Decision saved. Approve on a replay to see the export."
                  : cursor >= LAST
                    ? "gwdb_cleaned_export.db · 4,796 rows"
                    : "Writing gwdb_cleaned_export.db"}
              </p>
            </section>

            {/* the approval card: slides in when the run pauses */}
            <section
              className={`${r.card} ${r.approval} ${waiting || decided ? r.cardIn : ""} ${waiting ? r.waitingGlow : ""} ${decided ? r.resolved : ""}`}
              aria-label="Approval request"
              aria-hidden={!(waiting || decided)}
            >
              <div className={r.ask}>
                <span className={r.askState}>
                  {phase === "rejected"
                    ? `Rejected at ${decidedAt}`
                    : decided
                      ? `Approved at ${decidedAt}`
                      : "Waiting for you"}
                </span>
                <span className={r.mono}>Step 5 of 7</span>
              </div>
              <div className={r.askBody}>
                <h3>Export 4,796 cleaned well records to SQLite?</h3>
                <ul>
                  <li>16 duplicate rows removed</li>
                  <li>212 missing values filled</li>
                  <li>Schema mapped as a dry run: nothing written yet</li>
                </ul>
              </div>
              {/* Approve only until the backend stops a run on reject (reports/engineering/2, approval items). */}
              <div className={r.actions}>
                <button
                  ref={approveRef}
                  type="button"
                  className={r.approve}
                  onClick={approve}
                  disabled={!waiting}
                  tabIndex={waiting ? 0 : -1}
                >
                  Approve
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>

      <div className={r.under}>
        <p>
          Sample data. The steps, agent, tools and export file match the groundwater-records
          workflow in Sydiqa.
        </p>
        <button
          ref={replayRef}
          type="button"
          className={`${r.replay} ${ended ? r.replayOn : ""}`}
          onClick={replay}
          disabled={!ended}
          tabIndex={ended ? 0 : -1}
        >
          <RotateCcw strokeWidth={1.8} aria-hidden="true" />
          Replay run
        </button>
      </div>
    </div>
  );
}
