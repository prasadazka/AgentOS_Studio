"use client";

import { useEffect, useState } from "react";
import s from "./home.module.css";
import { prefersReducedMotion, useInView } from "./parts";
import AppClip from "./AppClip";

const LOG = [
  { tool: "gwdb_duplicates", result: "16 duplicate rows found" },
  { tool: "gwdb_remove_duplicates", result: "first of each kept · 4,796 rows left" },
  { tool: "gwdb_missing_values", result: "212 empty cells in 5 columns" },
  { tool: "gwdb_fill_missing", result: "numeric columns: median" },
  { tool: "gwdb_fill_missing", result: "text columns: “unknown”" },
  { tool: "gwdb_data_profile", result: "0 duplicates · 0 empty cells" },
];

function RunMedia() {
  const [ref, seen] = useInView<HTMLDivElement>(0.5);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!seen) return;
    if (prefersReducedMotion()) {
      setShown(LOG.length + 1);
      return;
    }
    let n = 0;
    const t = setInterval(() => {
      n += 1;
      setShown(n);
      if (n > LOG.length) clearInterval(t);
    }, 520);
    return () => clearInterval(t);
  }, [seen]);

  const finished = shown > LOG.length;

  return (
    <div ref={ref} className={s.log}>
      <div className={s.logBar}>
        <span className={s.mono}>Clean Data · GWDBDataAgent · gpt-4o</span>
        <span className={`${s.mono} ${s.logState} ${finished ? s.fin : seen ? s.live : ""}`}>
          {finished ? "Done · 12.6s" : "Running"}
        </span>
      </div>
      <ol className={s.logBody}>
        {LOG.map((l, i) => (
          <li key={i} className={i < shown ? s.in : undefined}>
            <span className={s.k}>›</span>
            <span>
              <span className={s.t}>{l.tool}</span>
              <span className={s.r}>{l.result}</span>
            </span>
          </li>
        ))}
        <li className={finished ? s.in : undefined}>
          <span className={s.ok}>✓</span>
          <span className={s.ok}>Step complete. Output passed to Apply Schema.</span>
        </li>
      </ol>
    </div>
  );
}

const STEPS = [
  {
    key: "build",
    tag: "Build",
    title: "Lay out the workflow",
    body: "Place the steps on a canvas: agents, tools, conditions and approvals. Give each agent a model, its instructions and the tools it may use.",
    spec: ["Start", "Agent", "Tool", "Condition", "Approval", "End"],
    media: (
      <AppClip
        src="/site/app-builder.mp4"
        poster="/site/app-builder.jpg"
        phoneSrc="/site/app-builder-phone.mp4"
        phonePoster="/site/app-builder-phone.jpg"
        label="The Sydiqa builder: selecting a step on the groundwater-records workflow opens its settings, with the model, temperature, instructions and tools."
        caption="Recorded in the app"
      />
    ),
    caption: "The builder",
  },
  {
    key: "run",
    tag: "Run",
    title: "Let agents run it",
    body: "Each agent uses only the tools you allow: read files, query data, clean and reconcile records. Each step's status and output appear as the run goes.",
    spec: ["Your files", "Allowed tools only", "Step output"],
    media: <RunMedia />,
    caption: "Inside one step",
  },
  {
    key: "decide",
    tag: "Decide",
    title: "Approve what matters",
    body: "The run stops at each approval step and waits for a person to approve or reject. The decision is saved with the run, with the time it was made.",
    spec: ["Approve", "Reject", "Saved with the run"],
    media: (
      <AppClip
        src="/site/app-run.mp4"
        poster="/site/app-run.jpg"
        phoneSrc="/site/app-run-phone.mp4"
        phonePoster="/site/app-run-phone.jpg"
        label="A run in Sydiqa: it pauses at the approval step, a person adds a comment and approves, and the run completes."
        caption="Recorded in the app"
      />
    ),
    caption: "A run waiting for a person",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className={`${s.how} ${s.anchor}`} aria-labelledby="how-title">
      <div className={s.wrap}>
        <div className={s.sectionHead}>
          <div>
            <span className={`${s.mono} ${s.label}`}>How it works</span>
            <h2 id="how-title" className={s.h2}>
              Every run follows the steps you set.
            </h2>
          </div>
          <p className={s.sectionLead}>
            Build the workflow once. Agents handle the volume, and the decisions you mark stay
            with your people.
          </p>
        </div>

        <div className={s.stepRows}>
          {STEPS.map((step, i) => (
            <article key={step.key} className={s.stepRow} aria-labelledby={`step-${step.key}`}>
              <div className={s.stepText}>
                <div className={`${s.mono} ${s.stepTop}`}>
                  <span>{step.tag}</span>
                  <span>
                    {String(i + 1).padStart(2, "0")} / 03
                  </span>
                </div>
                <div className={s.stepNum} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h3 id={`step-${step.key}`}>{step.title}</h3>
                <p>{step.body}</p>
                <ul className={s.spec} aria-label={`${step.tag} details`}>
                  {step.spec.map((x) => (
                    <li key={x} className={s.mono}>
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
              <div className={s.media}>
                <span className={`${s.mono} ${s.mediaTag}`}>{step.caption}</span>
                {step.media}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
