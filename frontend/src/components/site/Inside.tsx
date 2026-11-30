"use client";

import { useState } from "react";
import { Bot, Flag, GitFork, Play, UserCheck, Wrench } from "lucide-react";
import s from "./home.module.css";

const CHAIN = [
  { name: "Start", icon: Play, tone: s.tStart },
  { name: "Agent", icon: Bot, tone: s.tAgent },
  { name: "Tool", icon: Wrench, tone: s.tTool },
  { name: "Condition", icon: GitFork, tone: s.tCond },
  { name: "Approval", icon: UserCheck, tone: s.tAppr },
  { name: "End", icon: Flag, tone: s.tEnd },
];

// Model names as listed in the product's agent settings.
const MODELS = [
  { provider: "OpenAI", names: "GPT-4o, GPT-4o Mini, GPT-4 Turbo, o3 Mini" },
  { provider: "Anthropic", names: "Claude Sonnet 4, Claude Opus 4, Claude Haiku 4.5" },
  { provider: "Google", names: "Gemini 2.5 Pro, Gemini 2.5 Flash, Gemini 2.0 Flash" },
];

// Real tool names from the registry, across its categories.
const TOOLS_A = [
  "file_read", "pdf_extract_text", "csv_process", "gwdb_load_file", "gwdb_data_profile",
  "gwdb_remove_duplicates", "gwdb_fill_missing", "gwdb_validate_fk", "gwdb_to_sqlite",
  "dataframe_merge", "dataframe_pivot", "sql_executor", "geo_build_rtree", "geo_radius_query",
];
const TOOLS_B = [
  "dataframe_quality_report", "dataframe_read_excel", "gwdb_sql_query", "csv_to_sqlite",
  "geo_export", "git_diff", "git_pr_create", "cloud_run_logs", "gcp_logging",
  "arxiv_search", "wikipedia_search", "pii_mask", "file_compare", "gwdb_to_parquet",
];

// Sample bars for the chart in a project answer.
const BARS = [22, 30, 44, 60, 76, 63, 50, 41];

function Ticker() {
  const [paused, setPaused] = useState(false);
  return (
    <>
      <div className={`${s.ticker} ${paused ? s.paused : ""}`} aria-hidden="true">
        {[TOOLS_A, TOOLS_B].map((row, i) => (
          <div key={i} className={s.tickerRow}>
            {[...row, ...row].map((t, j) => (
              <span key={j}>{t}</span>
            ))}
          </div>
        ))}
      </div>
      <button
        type="button"
        className={`${s.mono} ${s.pauseBtn}`}
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
      >
        {paused ? "Play" : "Pause"} tool list
      </button>
    </>
  );
}

export default function Inside() {
  return (
    <section
      id="inside"
      className={`${s.inside} ${s.light} ${s.curve} ${s.anchor}`}
      aria-labelledby="inside-title"
    >
      <div className={s.wrap}>
        <div className={s.sectionHead}>
          <div>
            <span className={`${s.mono} ${s.label}`}>What&rsquo;s inside</span>
            <h2 id="inside-title" className={s.h2}>
              What the product does today.
            </h2>
          </div>
          <p className={s.sectionLead}>
            Everything listed here works in the current release. Nothing on this page is a
            roadmap item.
          </p>
        </div>

        <div className={s.cells}>
          <article className={`${s.cell} ${s.c4}`}>
            <span className={`${s.mono} ${s.label}`}>Workflows</span>
            <h3>Visual workflows with approval steps</h3>
            <p>
              Build a run on a canvas from six kinds of step. An approval step pauses the run
              until someone approves or rejects it.
            </p>
            <div className={s.viz}>
              <div className={s.chain}>
                {CHAIN.map(({ name, icon: Icon, tone }, i) => (
                  <span key={name} style={{ display: "contents" }}>
                    {i > 0 && <span className={s.link} aria-hidden="true" />}
                    <span className={`${s.chip} ${name === "Approval" ? s.amberRing : ""}`}>
                      <span className={`${s.ico} ${tone}`}>
                        <Icon strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      {name}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </article>

          <article className={`${s.cell} ${s.c2}`}>
            <span className={`${s.mono} ${s.label}`}>Models</span>
            <h3>Agents on OpenAI, Anthropic or Gemini</h3>
            <p>Choose the model for each agent, with its own instructions and tools.</p>
            <div className={s.viz}>
              <ul className={s.models}>
                {MODELS.map((m) => (
                  <li key={m.provider}>
                    <span className={s.mono}>{m.provider}</span>
                    <span>{m.names}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <article className={`${s.cell} ${s.c2}`}>
            <span className={`${s.mono} ${s.label}`}>Tools</span>
            <h3>About 150 tools</h3>
            <p>
              For files and PDFs, data cleaning and export, SQL, geospatial work, git and Google
              Cloud.
            </p>
            <div className={s.viz}>
              <div className={s.big} aria-hidden="true">
                150<span>Tools</span>
              </div>
              <Ticker />
            </div>
          </article>

          <article className={`${s.cell} ${s.c2}`}>
            <span className={`${s.mono} ${s.label}`}>Projects</span>
            <h3>Questions over your files, with charts</h3>
            <p>
              Upload files to a project and ask about them in plain English. Answers can include
              charts drawn from the data.
            </p>
            <div className={s.viz} aria-hidden="true">
              <div className={s.chat}>
                <div className={s.ask}>How many wells were drilled each decade?</div>
                <div className={s.answer}>
                  Drilling peaked in the 1980s, then fell off.
                  <div className={s.bars}>
                    {BARS.map((h, i) => (
                      <i key={i} style={{ height: `${h}%` }} />
                    ))}
                  </div>
                  <div className={s.barsAxis}>
                    <span>1940s</span>
                    <span>2010s</span>
                  </div>
                </div>
              </div>
              <div className={`${s.mono} ${s.sample}`}>Sample question and chart</div>
            </div>
          </article>

          <article className={`${s.cell} ${s.c2}`}>
            <span className={`${s.mono} ${s.label}`}>Maps</span>
            <h3>Spatial results on a map</h3>
            <p>
              Open GeoJSON from a run, or upload your own, and inspect it on an interactive map.
            </p>
            <div className={s.viz} aria-hidden="true">
              <div className={s.map}>
                <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">
                  <g fill="none" stroke="rgba(14,15,18,.12)" strokeWidth="1">
                    <path d="M0 140 C60 120 90 160 150 132 S250 90 320 118" />
                    <path d="M0 60 C70 80 120 40 180 62 S270 96 320 70" />
                    <path d="M40 0 C60 60 30 120 70 200" />
                    <path d="M230 0 C210 70 250 130 220 200" />
                  </g>
                  <path
                    d="M-10 170 C40 150 70 176 120 158 S200 120 330 140"
                    fill="none"
                    stroke="#b9cfd6"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <g fill="#0e0f12">
                    {[
                      [88, 58], [96, 66], [104, 54], [112, 70], [98, 78], [120, 60], [128, 74],
                      [182, 92], [190, 100], [198, 88], [206, 104], [176, 104], [214, 94],
                      [246, 52], [254, 60], [262, 48], [150, 130], [158, 122], [60, 112], [70, 104],
                    ].map(([x, y], i) => (
                      <circle key={i} cx={x} cy={y} r="3.2" />
                    ))}
                  </g>
                  <circle cx="190" cy="98" r="30" fill="rgba(14,15,18,.05)" stroke="rgba(14,15,18,.4)" strokeDasharray="3 3" />
                </svg>
                <span className={`${s.mono} ${s.mapTag}`}>GeoJSON · sample</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
