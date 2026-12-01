"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Copy,
  Download,
  LogOut,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Settings,
  Trash2,
  Upload,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { Checkbox, Field, Input, Select, Textarea, Toggle } from "@/components/ui/Field";
import Tabs from "@/components/ui/Tabs";
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  Skeleton,
  StatusPill,
  Table,
  Td,
  Th,
} from "@/components/ui/Display";
import Dialog from "@/components/ui/Dialog";
import Drawer from "@/components/ui/Drawer";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { ToastView, useToast } from "@/components/ui/Toast";
import Tooltip from "@/components/ui/Tooltip";
import Menu from "@/components/ui/Menu";
import WorkflowNode, { type StepState, type StepType } from "@/components/run/WorkflowNode";
import ApprovalCard from "@/components/run/ApprovalCard";
import RunWindow, { RunRecord, type RecordLine, type RunStep } from "@/components/run/RunWindow";
import ui from "@/components/ui/ui.module.css";
import s from "./ds.module.css";

/* ------------------------------------------------------------------ */

const SECTIONS = [
  ["colour", "Colour"],
  ["type", "Type"],
  ["space", "Space and shape"],
  ["buttons", "Buttons"],
  ["fields", "Fields"],
  ["tabs", "Tabs"],
  ["status", "Status and badges"],
  ["table", "Table"],
  ["cards", "Cards"],
  ["headers", "Page header"],
  ["empty", "Empty and loading"],
  ["dialogs", "Dialogs"],
  ["toasts", "Toasts"],
  ["menus", "Tooltip and menu"],
  ["nodes", "Workflow nodes"],
  ["approval", "Approval card"],
  ["run", "Run window"],
] as const;

function Section({
  id,
  title,
  note,
  children,
}: {
  id: string;
  title: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={s.section} aria-labelledby={`${id}-t`}>
      <h2 id={`${id}-t`} className={s.sectionTitle}>
        {title}
      </h2>
      {note && <p className={s.sectionNote}>{note}</p>}
      {children}
    </section>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={s.block}>
      <h3 className={s.blockTitle}>{title}</h3>
      {children}
    </div>
  );
}

function State({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className={s.state}>
      {children}
      <span>{label}</span>
    </div>
  );
}

/* ---------------- colour ---------------- */

const COLOUR_GROUPS: { title: string; tokens: [string, string][] }[] = [
  {
    title: "Surfaces",
    tokens: [
      ["--paper", "Website and login, app canvas"],
      ["--paper-2", "Raised areas, row hover"],
      ["--surface", "Panels, cards, inputs"],
      ["--sunken", "Table headers, wells"],
    ],
  },
  {
    title: "Text and lines",
    tokens: [
      ["--ink", "Main text, primary buttons"],
      ["--ink-2", "Secondary text"],
      ["--mute", "Labels, help, placeholders"],
      ["--faint", "Disabled, decorative"],
      ["--rule", "Hairlines"],
      ["--rule-2", "Stronger borders, inputs"],
    ],
  },
  {
    title: "A person's action",
    tokens: [
      ["--amber", "Approve, Book a demo"],
      ["--amber-h", "Hover"],
    ],
  },
  {
    title: "Website dark chapters",
    tokens: [
      ["--night", "Dark sections"],
      ["--night-2", "Raised on dark"],
      ["--on-night", "Text on dark"],
      ["--on-night-2", "Secondary on dark"],
    ],
  },
  {
    title: "Workflow step tiles",
    tokens: [
      ["--step-start", "Start"],
      ["--step-agent", "Agent"],
      ["--step-tool", "Tool"],
      ["--step-condition", "Condition"],
      ["--step-approval", "Approval"],
      ["--step-end", "End"],
    ],
  },
  {
    title: "Charts, in order",
    tokens: [
      ["--chart-1", "Series 1"],
      ["--chart-2", "Series 2"],
      ["--chart-3", "Series 3"],
      ["--chart-4", "Series 4"],
      ["--chart-5", "Series 5"],
      ["--chart-6", "Series 6"],
    ],
  },
];

function useTokenValues(names: string[]) {
  const [values, setValues] = useState<Record<string, string>>({});
  useEffect(() => {
    const cs = getComputedStyle(document.documentElement);
    setValues(Object.fromEntries(names.map((n) => [n, cs.getPropertyValue(n).trim()])));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return values;
}

function Colours() {
  const all = COLOUR_GROUPS.flatMap((g) => g.tokens.map(([n]) => n));
  const values = useTokenValues(all);
  return (
    <>
      {COLOUR_GROUPS.map((g) => (
        <Block key={g.title} title={g.title}>
          <div className={s.swatches}>
            {g.tokens.map(([name, use]) => (
              <div key={name} className={s.swatch}>
                <div className={s.chip} style={{ background: `var(${name})` }} />
                <div className={s.swatchText}>
                  <b>{use}</b>
                  <span>
                    {name} {values[name] ? `· ${values[name]}` : ""}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Block>
      ))}
      <Block title="Status: shared by the website demo and the app, nothing else">
        <div className={s.gap8}>
          <StatusPill status="running" />
          <StatusPill status="waiting" />
          <StatusPill status="done" />
          <StatusPill status="rejected" />
          <StatusPill status="skipped" />
        </div>
      </Block>
    </>
  );
}

/* ---------------- type ---------------- */

const TYPE_ROWS: { role: string; meta: string; style: React.CSSProperties; text: string }[] = [
  { role: "Page title", meta: "24/30 · 500 · −0.02em", style: { font: "500 24px/30px var(--font-sans)", letterSpacing: "-0.02em" }, text: "Workflows" },
  { role: "Section title", meta: "20/26 · 500 · −0.015em", style: { font: "500 20px/26px var(--font-sans)", letterSpacing: "-0.015em" }, text: "Recent runs" },
  { role: "Big number", meta: "32/36 · 400 · −0.03em · tabular", style: { font: "400 32px/36px var(--font-sans)", letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }, text: "4,796" },
  { role: "Lead", meta: "16/24 · 400 · −0.005em", style: { font: "400 16px/24px var(--font-sans)", letterSpacing: "-0.005em" }, text: "Agents load the well records, clean them and map them to tables." },
  { role: "Body and controls", meta: "14/20 · 400", style: { font: "400 14px/20px var(--font-sans)" }, text: "The run stops at each approval step and waits for a person." },
  { role: "Secondary, table cells", meta: "13/18 · 400", style: { font: "400 13px/18px var(--font-sans)", color: "var(--ink-2)" }, text: "Updated 2 hours ago" },
  { role: "Label, eyebrow, button", meta: "Geist Mono 11–12/16 · 500 · +0.08em", style: { font: "500 11px/16px var(--font-mono)", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--mute)" }, text: "Run record" },
  { role: "Code, IDs, file names", meta: "Geist Mono 12–13/18 · 400", style: { font: "400 13px/18px var(--font-mono)" }, text: "gwdb_cleaned_export.db" },
];

/* ---------------- run window simulation ---------------- */

const GWDB: { id: string; type: StepType; name: string; detail: string; took?: string }[] = [
  { id: "start", type: "start", name: "Upload & Configure", detail: "WellMain.txt" },
  { id: "load", type: "agent", name: "Load & Profile", detail: "5 tools", took: "4.1s" },
  { id: "clean", type: "agent", name: "Clean Data", detail: "6 tools", took: "12.6s" },
  { id: "schema", type: "agent", name: "Apply Schema", detail: "Dry run", took: "7.9s" },
  { id: "review", type: "approval", name: "Review & Approve", detail: "Waits for a person" },
  { id: "export", type: "agent", name: "Export Data", detail: "SQLite", took: "3.2s" },
  { id: "end", type: "end", name: "Done", detail: "Run saved" },
];
const REVIEW = 4;

type Phase = "idle" | "running" | "waiting" | "finishing" | "done" | "rejected";

function clock() {
  return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function RunWindowDemo() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [cursor, setCursor] = useState(-1);
  const [at, setAt] = useState("");
  const [busy, setBusy] = useState<"approve" | "reject" | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));
  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clear, []);

  const start = useCallback(() => {
    clear();
    setAt("");
    setBusy(null);
    setPhase("running");
    setCursor(0);
    [600, 1200, 1300, 1200].reduce((t, beat, i) => {
      const next = t + beat;
      later(() => {
        setCursor(i + 1);
        if (i + 1 === REVIEW) setPhase("waiting");
      }, next);
      return next;
    }, 0);
  }, []);

  function decide(kind: "approve" | "reject") {
    setBusy(kind);
    later(() => {
      setBusy(null);
      setAt(clock());
      if (kind === "reject") {
        setPhase("rejected");
        return;
      }
      setPhase("finishing");
      setCursor(REVIEW + 1);
      later(() => setCursor(GWDB.length - 1), 1300);
      later(() => setPhase("done"), 1700);
    }, 500);
  }

  const steps: RunStep[] = GWDB.map((st, i) => {
    let state: StepState = phase === "idle" ? "idle" : "todo";
    let badge: string | undefined;
    if (phase !== "idle") {
      if (i === REVIEW) {
        if (phase === "rejected") {
          state = "rejected";
          badge = `Rejected ${at}`;
        } else if (cursor > REVIEW) {
          state = "done";
          badge = `Approved ${at}`;
        } else if (cursor === REVIEW) state = "waiting";
      } else if (phase === "rejected" && i > REVIEW) {
        state = "skipped";
      } else if (i < cursor || (phase === "done" && i === cursor)) {
        state = "done";
        badge = st.type === "start" ? "Started" : st.type === "end" ? "Completed" : st.took;
      } else if (i === cursor) state = "running";
    }
    return { id: st.id, type: st.type, name: st.name, detail: st.detail, state, badge };
  });

  const decided = phase === "finishing" || phase === "done" || phase === "rejected";
  const lines: RecordLine[] = [
    { label: "Load & Profile", value: "4.1s" },
    { label: "Clean Data · 6 tools", value: "12.6s" },
    { label: "Apply Schema · dry run", value: "7.9s" },
    phase === "rejected"
      ? { label: "Rejected", value: at, tone: "no" }
      : { label: "Approved", value: at, tone: "ok" },
  ];
  if (phase === "finishing") lines.push({ label: "Export Data", value: "running", tone: "pending" });
  if (phase === "done") lines.push({ label: "Export Data", value: "3.2s" });

  const status =
    phase === "idle"
      ? undefined
      : phase === "waiting"
        ? ("waiting" as const)
        : phase === "done"
          ? ("done" as const)
          : phase === "rejected"
            ? ("rejected" as const)
            : ("running" as const);
  const statusLabel =
    phase === "waiting" ? "Paused for approval" : phase === "done" ? "Completed" : undefined;

  return (
    <RunWindow
      title="GWDB Data Cleaning & Export"
      subtitle="Sample run"
      status={status}
      statusLabel={statusLabel}
      steps={steps}
      approval={
        phase === "waiting" || decided ? (
          <ApprovalCard
            question="Export 4,796 cleaned well records to SQLite?"
            facts={[
              "16 duplicate rows removed",
              "212 missing values filled",
              "Schema mapped as a dry run: nothing written yet",
            ]}
            meta="Step 5 of 7"
            state={phase === "rejected" ? "rejected" : decided ? "approved" : "waiting"}
            decidedAt={at}
            busy={busy}
            onApprove={() => decide("approve")}
            onReject={() => decide("reject")}
          />
        ) : undefined
      }
      record={
        decided ? (
          <RunRecord
            lines={lines}
            footer={
              phase === "done"
                ? "gwdb_cleaned_export.db · 4,796 rows"
                : phase === "rejected"
                  ? "Decision saved with the run."
                  : "Writing gwdb_cleaned_export.db"
            }
          />
        ) : undefined
      }
      footer={
        <>
          <span>Sample data, in the shape of the groundwater-records workflow.</span>
          {phase === "idle" ? (
            <Button size="sm" icon={<Play strokeWidth={1.5} />} onClick={start}>
              Start run
            </Button>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              icon={<RotateCcw strokeWidth={1.5} />}
              onClick={start}
              disabled={!(phase === "done" || phase === "rejected")}
            >
              Replay
            </Button>
          )}
        </>
      }
    />
  );
}

/* ---------------- the page ---------------- */

export default function DesignSystem() {
  const toast = useToast();
  const [tab, setTab] = useState("steps");
  const [check, setCheck] = useState(true);
  const [toggleA, setToggleA] = useState(false);
  const [toggleB, setToggleB] = useState(true);
  const [dialog, setDialog] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [confirm, setConfirm] = useState(false);

  return (
    <div className={s.page}>
      <PageHeader
        eyebrow="Internal"
        title="Design system"
        description="Every Sydiqa component in each of its states. Colours, type, space and motion come from src/styles/tokens.css."
      />

      <nav className={s.toc} aria-label="On this page">
        {SECTIONS.map(([id, label]) => (
          <a key={id} href={`#${id}`}>
            {label}
          </a>
        ))}
      </nav>

      <Section id="colour" title="Colour" note="Amber appears only where a person acts, always with ink text. Status colours are for run and step states only.">
        <Colours />
      </Section>

      <Section id="type" title="Type" note="Geist for the interface, Geist Mono for labels, IDs, code and numbers. Weights 400 and 500.">
        <div className={s.panel}>
          {TYPE_ROWS.map((r) => (
            <div key={r.role} className={s.typeRow}>
              <div>
                <div style={{ font: "500 13px/18px var(--font-sans)" }}>{r.role}</div>
                <div className={s.typeMeta}>{r.meta}</div>
              </div>
              <div style={r.style}>{r.text}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="space" title="Space and shape" note="A 4px base. Structure comes from hairlines; shadows only on floating layers.">
        <Block title="Spacing">
          <div className={s.scale}>
            {[4, 8, 12, 16, 20, 24, 32, 40, 48, 64].map((n) => (
              <div key={n} className={s.space}>
                <i style={{ width: n, height: n }} />
                {n}
              </div>
            ))}
          </div>
        </Block>
        <Block title="Radius">
          <div className={s.scale}>
            {[
              [6, "6 · small"],
              [8, "8 · buttons"],
              [12, "12 · cards"],
              [16, "16 · dialogs"],
            ].map(([r, label]) => (
              <div key={label} className={s.radius} style={{ borderRadius: r as number }}>
                {label}
              </div>
            ))}
          </div>
        </Block>
        <Block title="Floating shadow">
          <div className={s.shadowCard}>--shadow-float</div>
        </Block>
      </Section>

      <Section id="buttons" title="Buttons" note="Labels in Geist Mono, uppercase. Primary is ink; Approve is amber and only for a person's decision; Danger always asks first.">
        {(["primary", "approve", "secondary", "ghost", "danger"] as const).map((v) => {
          const label = v === "approve" ? "Approve" : v === "danger" ? "Delete" : v === "ghost" ? "Cancel" : v === "secondary" ? "Export" : "Save";
          return (
            <Block key={v} title={v}>
              <div className={s.states}>
                <State label="Default">
                  <Button variant={v}>{label}</Button>
                </State>
                <State label="Hover">
                  <Button variant={v} data-force="hover">
                    {label}
                  </Button>
                </State>
                <State label="Focus">
                  <Button variant={v} data-force="focus">
                    {label}
                  </Button>
                </State>
                <State label="Disabled">
                  <Button variant={v} disabled>
                    {label}
                  </Button>
                </State>
                <State label="Loading">
                  <Button variant={v} loading>
                    {label}
                  </Button>
                </State>
              </div>
            </Block>
          );
        })}
        <Block title="Sizes and icons">
          <div className={s.states}>
            <State label="Small · 32">
              <Button size="sm" icon={<Plus strokeWidth={1.5} />}>
                New workflow
              </Button>
            </State>
            <State label="Default · 40">
              <Button icon={<Plus strokeWidth={1.5} />}>New workflow</Button>
            </State>
            <State label="Large · 44">
              <Button size="lg" icon={<Plus strokeWidth={1.5} />}>
                New workflow
              </Button>
            </State>
            <State label="Icon only, with a tooltip">
              <Tooltip content="Duplicate">
                <Button variant="secondary" iconOnly aria-label="Duplicate" icon={<Copy strokeWidth={1.5} />} />
              </Tooltip>
            </State>
            <State label="Link">
              <Button variant="secondary" href="#buttons" icon={<Download strokeWidth={1.5} />}>
                Download
              </Button>
            </State>
          </div>
        </Block>
      </Section>

      <Section id="fields" title="Fields" note="White, 40px high, 8px radius. Focus is a 2px ink outline. Errors say what happened and what to do, with an icon.">
        <Block title="Text input">
          <div className={s.fieldStates}>
            <Field label="Default">
              <Input placeholder="e.g. Clean well records" />
            </Field>
            <Field label="Hover">
              <Input placeholder="e.g. Clean well records" data-force="hover" />
            </Field>
            <Field label="Focus">
              <Input defaultValue="Clean well records" data-force="focus" />
            </Field>
            <Field label="Filled" hint="Shown on the workflow list.">
              <Input defaultValue="GWDB Data Cleaning & Export" />
            </Field>
            <Field label="Disabled">
              <Input placeholder="Not editable" disabled />
            </Field>
            <Field label="Read only">
              <Input defaultValue="19f9d07d56f6" readOnly mono />
            </Field>
            <Field label="Error" error="Enter a name for the workflow. It appears on the workflow list.">
              <Input defaultValue="" placeholder="e.g. Clean well records" />
            </Field>
            <Field label="Optional field" optional>
              <Input placeholder="Add a note" />
            </Field>
          </div>
        </Block>
        <Block title="Select and text area">
          <div className={s.fieldStates}>
            <Field label="Model">
              <Select defaultValue="gpt-4o">
                <option value="gpt-4o">GPT-4o</option>
                <option value="claude-sonnet-4">Claude Sonnet 4</option>
                <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
              </Select>
            </Field>
            <Field label="Disabled select">
              <Select disabled defaultValue="sqlite">
                <option value="sqlite">SQLite</option>
              </Select>
            </Field>
            <Field label="Instructions" hint="What the agent does in this step.">
              <Textarea defaultValue="Remove duplicate rows, then fill missing values: median for numbers, “unknown” for text." />
            </Field>
            <Field label="Instructions, error" error="Instructions can't be empty. Describe what the agent should do.">
              <Textarea placeholder="Describe the step" />
            </Field>
          </div>
        </Block>
        <Block title="Checkbox and toggle">
          <div className={s.states}>
            <State label="Checkbox">
              <Checkbox label="Remove duplicates" checked={check} onChange={(e) => setCheck(e.target.checked)} />
            </State>
            <State label="Unchecked">
              <Checkbox label="Keep originals" defaultChecked={false} />
            </State>
            <State label="Focus">
              <Checkbox label="Remove duplicates" defaultChecked data-force="focus" />
            </State>
            <State label="Disabled">
              <Checkbox label="Remove duplicates" defaultChecked disabled />
            </State>
            <State label="Toggle off">
              <Toggle label="Auto-approve" checked={toggleA} onChange={setToggleA} />
            </State>
            <State label="Toggle on">
              <Toggle label="Notify me" checked={toggleB} onChange={setToggleB} />
            </State>
            <State label="Toggle focus">
              <Toggle label="Notify me" checked onChange={() => {}} data-force="focus" />
            </State>
            <State label="Toggle disabled">
              <Toggle label="Notify me" checked={false} onChange={() => {}} disabled />
            </State>
          </div>
        </Block>
      </Section>

      <Section id="tabs" title="Tabs" note="Arrow keys move between tabs; Home and End jump to the ends.">
        <div className={s.panel}>
          <Tabs
            label="Workflow"
            value={tab}
            onChange={setTab}
            items={[
              { id: "steps", label: "Steps", count: 7, content: <p className={ui.hint}>Seven steps, from upload to export.</p> },
              { id: "runs", label: "Runs", count: 3, content: <p className={ui.hint}>Each run, with its approvals and timings.</p> },
              { id: "settings", label: "Settings", content: <p className={ui.hint}>Name, description and inputs.</p> },
              { id: "versions", label: "Versions", disabled: true, content: null },
            ]}
          />
        </div>
      </Section>

      <Section id="status" title="Status and badges" note="A status always has a dot and a label, never colour alone.">
        <Block title="Status pills">
          <div className={s.states}>
            <State label="Running">
              <StatusPill status="running" />
            </State>
            <State label="Waiting for a person">
              <StatusPill status="waiting" />
            </State>
            <State label="Done, with a timing">
              <StatusPill status="done">4.1s</StatusPill>
            </State>
            <State label="Rejected or failed">
              <StatusPill status="rejected" />
            </State>
            <State label="Skipped or not run">
              <StatusPill status="skipped" />
            </State>
            <State label="Large, for a run">
              <StatusPill status="waiting" size="lg">
                Paused for approval
              </StatusPill>
            </State>
          </div>
        </Block>
        <Block title="Badges">
          <div className={s.states}>
            <State label="Neutral">
              <Badge>Default</Badge>
            </State>
            <State label="Outline">
              <Badge tone="outline">Template</Badge>
            </State>
            <State label="Ink">
              <Badge tone="ink">New</Badge>
            </State>
            <State label="Count">
              <Badge>152</Badge>
            </State>
          </div>
        </Block>
      </Section>

      <Section id="table" title="Table" note="Sunken header in mono, 44px rows, hairlines, a warm hover tint, and right-aligned tabular numbers.">
        <Block title="With data (second row shows hover)">
          <Table label="Workflows">
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Kind</Th>
                <Th numeric>Steps</Th>
                <Th>Last run</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <Td>GWDB Data Cleaning &amp; Export</Td>
                <Td muted>Workflow</Td>
                <Td numeric>7</Td>
                <Td mono muted>
                  14:02
                </Td>
                <Td>
                  <StatusPill status="waiting" />
                </Td>
              </tr>
              <tr data-force="hover">
                <Td>Multi-File Merge</Td>
                <Td muted>Template</Td>
                <Td numeric>5</Td>
                <Td mono muted>
                  —
                </Td>
                <Td>
                  <StatusPill status="skipped" />
                </Td>
              </tr>
              <tr>
                <Td>Geo R-Tree Indexing</Td>
                <Td muted>Template</Td>
                <Td numeric>6</Td>
                <Td mono muted>
                  09:41
                </Td>
                <Td>
                  <StatusPill status="done" />
                </Td>
              </tr>
            </tbody>
          </Table>
        </Block>
        <Block title="Loading">
          <Table label="Workflows, loading">
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Kind</Th>
                <Th numeric>Steps</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {[0, 1, 2].map((i) => (
                <tr key={i}>
                  <Td>
                    <Skeleton width={180 - i * 30} />
                  </Td>
                  <Td>
                    <Skeleton width={70} />
                  </Td>
                  <Td numeric>
                    <Skeleton width={20} className="ml-auto" />
                  </Td>
                  <Td>
                    <Skeleton width={90} height={22} radius={999} />
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Block>
      </Section>

      <Section id="cards" title="Cards" note="White, 12px radius, a hairline, no shadow.">
        <div className={s.cols3}>
          <Card title="Agents" description="Reusable set-ups: model, tools and instructions.">
            <div style={{ font: "400 32px/36px var(--font-sans)", letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>12</div>
          </Card>
          <Card
            title="GWDB Data Cleaning & Export"
            description="Upload, clean, map, review, export."
            actions={
              <Menu
                triggerClassName={`${ui.btn} ${ui.ghost} ${ui.sm} ${ui.iconOnly}`}
                triggerLabel="Workflow actions"
                trigger={<Settings strokeWidth={1.5} aria-hidden="true" />}
                items={[
                  { label: "Edit", icon: <Pencil strokeWidth={1.5} /> },
                  { label: "Duplicate", icon: <Copy strokeWidth={1.5} /> },
                  "separator",
                  { label: "Delete", icon: <Trash2 strokeWidth={1.5} />, danger: true },
                ]}
              />
            }
            footer={
              <>
                <Button variant="secondary" size="sm">
                  Open
                </Button>
                <Button size="sm" icon={<Play strokeWidth={1.5} />}>
                  Run
                </Button>
              </>
            }
          >
            <StatusPill status="waiting" />
          </Card>
          <a href="#cards" className={ui.card}>
            <div className={ui.cardHead}>
              <div>
                <h3 className={ui.cardTitle}>A card that is a link</h3>
                <p className={ui.cardDesc}>Hover or focus it: the border firms up and the tint warms.</p>
              </div>
            </div>
            <div className={ui.cardBody}>
              <Badge tone="outline">Project</Badge>
            </div>
          </a>
        </div>
      </Section>

      <Section id="headers" title="Page header" note="Title 24/30, one line on what the page is for, actions on the right. Actions wrap below on phones.">
        <div className={s.panelPaper}>
          <PageHeader
            title="Workflows"
            description="Runs that mix agents, tools and approval steps."
            actions={
              <>
                <Button variant="secondary" icon={<Upload strokeWidth={1.5} />}>
                  Import
                </Button>
                <Button icon={<Plus strokeWidth={1.5} />}>New workflow</Button>
              </>
            }
          />
        </div>
      </Section>

      <Section id="empty" title="Empty and loading" note="Empty: one plain sentence and one primary action. Loading: skeletons in --sunken, never a spinner on a full page.">
        <div className={s.cols2}>
          <EmptyState
            title="No workflows yet"
            action={<Button icon={<Plus strokeWidth={1.5} />}>New workflow</Button>}
          >
            A workflow lays out the steps a run follows, including where a person approves.
          </EmptyState>
          <Card title="Loading">
            <div style={{ display: "grid", gap: 10 }}>
              <Skeleton width="40%" height={12} />
              <Skeleton width="70%" height={28} />
              <Skeleton height={12} />
              <Skeleton width="85%" height={12} />
            </div>
          </Card>
        </div>
      </Section>

      <Section id="dialogs" title="Dialogs" note="White, 16px radius, the floating shadow. Focus moves in and stays in; Escape closes; focus returns to the button that opened it.">
        <div className={s.gap8}>
          <Button variant="secondary" onClick={() => setDialog(true)}>
            Open dialog
          </Button>
          <Button variant="secondary" onClick={() => setDrawer(true)}>
            Open drawer
          </Button>
          <Button variant="danger" icon={<Trash2 strokeWidth={1.5} />} onClick={() => setConfirm(true)}>
            Delete workflow
          </Button>
        </div>
        <div className={s.cols2} style={{ marginTop: 24 }}>
          <div className={s.dialogStage}>
            <Dialog
              preview
              onClose={() => {}}
              title="Rename workflow"
              description="The new name shows on the workflow list."
              footer={
                <>
                  <Button variant="secondary">Cancel</Button>
                  <Button>Save</Button>
                </>
              }
            >
              <Field label="Name">
                <Input defaultValue="GWDB Data Cleaning & Export" />
              </Field>
            </Dialog>
          </div>
          <div className={s.dialogStage}>
            <ConfirmDialog
              preview
              open
              title="Delete this workflow?"
              message="GWDB Data Cleaning & Export and its run history will be deleted. This can't be undone."
              confirmLabel="Delete"
              onConfirm={() => {}}
              onCancel={() => {}}
            />
          </div>
        </div>

        <Dialog
          open={dialog}
          onClose={() => setDialog(false)}
          title="Rename workflow"
          description="The new name shows on the workflow list."
          footer={
            <>
              <Button variant="secondary" onClick={() => setDialog(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setDialog(false);
                  toast({ title: "Workflow renamed", tone: "success" });
                }}
              >
                Save
              </Button>
            </>
          }
        >
          <Field label="Name">
            <Input defaultValue="GWDB Data Cleaning & Export" />
          </Field>
        </Dialog>
        {drawer && (
          <Drawer
            title="Clean Data"
            subtitle="Agent · GWDBDataAgent"
            onClose={() => setDrawer(false)}
            footer={
              <>
                <Button variant="secondary" onClick={() => setDrawer(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setDrawer(false)}>Save</Button>
              </>
            }
          >
            <div style={{ display: "grid", gap: 20 }}>
              <Field label="Model">
                <Select defaultValue="gpt-4o">
                  <option value="gpt-4o">GPT-4o</option>
                  <option value="claude-sonnet-4">Claude Sonnet 4</option>
                </Select>
              </Field>
              <Field label="Instructions">
                <Textarea defaultValue="Remove duplicate rows, then fill missing values." />
              </Field>
            </div>
          </Drawer>
        )}
        <ConfirmDialog
          open={confirm}
          title="Delete this workflow?"
          message="GWDB Data Cleaning & Export and its run history will be deleted. This can't be undone."
          confirmLabel="Delete"
          onConfirm={() => {
            setConfirm(false);
            toast({ title: "Workflow deleted" });
          }}
          onCancel={() => setConfirm(false)}
        />
      </Section>

      <Section id="toasts" title="Toasts" note="Bottom right, ink with paper text. Errors stay until dismissed.">
        <div className={`${s.cols3} ${s.top}`}>
          <ToastView inline title="Workflow saved" tone="success" onDismiss={() => {}} />
          <ToastView inline title="Run started" description="GWDB Data Cleaning & Export" onDismiss={() => {}} />
          <ToastView
            inline
            tone="error"
            title="The run couldn't start"
            description="The server didn't answer. Check that it's running, then try again."
            onDismiss={() => {}}
          />
        </div>
        <div className={s.gap8} style={{ marginTop: 16 }}>
          <Button variant="secondary" onClick={() => toast({ title: "Workflow saved", tone: "success" })}>
            Show a toast
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              toast({
                title: "The run couldn't start",
                description: "The server didn't answer. Check that it's running, then try again.",
                tone: "error",
              })
            }
          >
            Show an error
          </Button>
        </div>
      </Section>

      <Section id="menus" title="Tooltip and menu" note="Tooltips show on hover or focus and hide with Escape. Menus open with a click, Enter or the down arrow, and move with the arrow keys.">
        <div className={`${s.cols3} ${s.top}`}>
          <State label="Tooltip, live">
            <Tooltip content="Export as SQLite">
              <Button variant="secondary" iconOnly aria-label="Export" icon={<Download strokeWidth={1.5} />} />
            </Tooltip>
          </State>
          <State label="Tooltip, shown">
            <span className={s.tipStatic}>Export as SQLite</span>
          </State>
          <State label="Menu, live">
            <Menu
              triggerClassName={`${ui.btn} ${ui.secondary}`}
              trigger={<>Account</>}
              align="start"
              header={
                <div style={{ display: "grid", gap: 2 }}>
                  <span style={{ font: "500 14px/20px var(--font-sans)" }}>Admin</span>
                  <span style={{ font: "400 12px/16px var(--font-mono)", color: "var(--mute)" }}>you@company.com</span>
                </div>
              }
              items={[
                { label: "Settings", icon: <Settings strokeWidth={1.5} />, disabled: true },
                "separator",
                { label: "Sign out", icon: <LogOut strokeWidth={1.5} /> },
              ]}
            />
          </State>
        </div>
        <Block title="Menu, open (second item shows hover)">
          <div className={s.menuStatic}>
            <button type="button" className={ui.menuItem}>
              <Pencil strokeWidth={1.5} aria-hidden="true" />
              Edit
            </button>
            <button type="button" className={ui.menuItem} data-force="hover">
              <Copy strokeWidth={1.5} aria-hidden="true" />
              Duplicate
            </button>
            <hr className={ui.menuSep} />
            <button type="button" className={`${ui.menuItem} ${ui.menuDanger}`}>
              <Trash2 strokeWidth={1.5} aria-hidden="true" />
              Delete
            </button>
          </div>
        </Block>
      </Section>

      <Section id="nodes" title="Workflow nodes" note="A white card with an icon tile in the step's colour, a mono type label and the step name. The status pill sits on top while a run is on.">
        <Block title="Each kind of step">
          <div className={s.nodes}>
            <WorkflowNode type="start" name="Upload & Configure" detail="File, export format" />
            <WorkflowNode type="agent" name="Clean Data" detail="GPT-4o · 6 tools" />
            <WorkflowNode type="tool" name="Convert to SQLite" detail="csv_to_sqlite" />
            <WorkflowNode type="condition" name="Any duplicates?" detail="has_error" />
            <WorkflowNode type="approval" name="Review & Approve" detail="Waits for a person" />
            <WorkflowNode type="end" name="Done" />
          </div>
        </Block>
        <Block title="Each state">
          <div className={s.nodes}>
            <WorkflowNode type="agent" name="Load & Profile" detail="Not started" state="todo" />
            <WorkflowNode type="agent" name="Clean Data" detail="GWDBDataAgent" state="running" />
            <WorkflowNode type="approval" name="Review & Approve" detail="Run paused" state="waiting" />
            <WorkflowNode type="agent" name="Apply Schema" detail="Dry run" state="done" badge="7.9s" />
            <WorkflowNode type="approval" name="Review & Approve" detail="By a person" state="rejected" badge="Rejected 14:02" />
            <WorkflowNode type="agent" name="Export Data" detail="After approval" state="skipped" />
            <WorkflowNode type="agent" name="Clean Data" detail="Selected in the builder" selected />
          </div>
        </Block>
      </Section>

      <Section id="approval" title="Approval card" note="What is being approved, the facts, then the decision. Reject shows only in the app, where a real person really rejects.">
        <div className={`${s.cols2} ${s.top}`}>
          <ApprovalCard
            question="Export 4,796 cleaned well records to SQLite?"
            facts={["16 duplicate rows removed", "212 missing values filled", "Schema mapped as a dry run: nothing written yet"]}
            meta="Step 5 of 7"
            onApprove={() => toast({ title: "Approved", tone: "success" })}
            onReject={() => toast({ title: "Rejected" })}
          />
          <ApprovalCard
            question="Export 4,796 cleaned well records to SQLite?"
            facts={["16 duplicate rows removed", "212 missing values filled"]}
            meta="Step 5 of 7 · sending"
            busy="approve"
            onApprove={() => {}}
            onReject={() => {}}
          />
          <ApprovalCard
            question="Export 4,796 cleaned well records to SQLite?"
            facts={["16 duplicate rows removed", "212 missing values filled"]}
            meta="Step 5 of 7"
            state="approved"
            decidedAt="14:02"
          />
          <ApprovalCard
            question="Export 4,796 cleaned well records to SQLite?"
            facts={["16 duplicate rows removed", "212 missing values filled"]}
            meta="Step 5 of 7"
            state="rejected"
            decidedAt="14:02"
          />
        </div>
      </Section>

      <Section id="run" title="Run window" note="The steps light up in turn, the approval card slides in, the run record stacks underneath. Start the sample run, then approve or reject it.">
        <RunWindowDemo />
      </Section>
    </div>
  );
}
