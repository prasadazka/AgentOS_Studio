import { StatusPill, type Status } from "@/components/ui/Display";
import WorkflowNode, { type StepState, type StepType } from "./WorkflowNode";
import s from "./run.module.css";

export interface RunStep {
  id: string;
  type: StepType;
  name: string;
  detail?: string;
  state: StepState;
  /** Pill text, e.g. "4.1s" or "Approved 14:02". */
  badge?: string;
}

export interface RecordLine {
  label: string;
  value?: string;
  tone?: "ok" | "no" | "pending";
}

/** What has happened in the run so far, with timings. */
export function RunRecord({
  lines,
  footer,
  saved = true,
  className,
}: {
  lines: RecordLine[];
  footer?: React.ReactNode;
  saved?: boolean;
  className?: string;
}) {
  return (
    <section className={`${s.record} ${className ?? ""}`} aria-label="Run record">
      <div className={s.recordHead}>
        <span className={s.eyebrow}>Run record</span>
        {saved && <StatusPill status="done">Saved</StatusPill>}
      </div>
      <ul className={s.lines}>
        {lines.map((l, i) => (
          <li key={`${l.label}-${i}`} className={l.tone ? s[l.tone] : undefined}>
            <span>
              {l.tone === "no" ? "✕" : l.tone === "pending" ? "…" : "✓"} {l.label}
            </span>
            {l.value && <span>{l.value}</span>}
          </li>
        ))}
      </ul>
      {footer && <p className={s.recordFoot}>{footer}</p>}
    </section>
  );
}

function edgeInto(prev: StepState, cur: StepState): "done" | "waiting" | "todo" {
  if (cur === "waiting") return "waiting";
  if (prev === "done" && cur !== "todo" && cur !== "skipped") return "done";
  return "todo";
}

/**
 * The run window: the steps in a row (stacked on narrow screens) lighting up in
 * turn, the approval card when the run waits for a person, and the run record
 * underneath. It only lays out what it is given; the page supplies run data.
 */
export default function RunWindow({
  title,
  subtitle,
  status,
  statusLabel,
  steps,
  approval,
  record,
  footer,
  className,
}: {
  title: string;
  subtitle?: string;
  /** Overall run state; omit before the run starts. */
  status?: Status;
  statusLabel?: string;
  steps: RunStep[];
  /** An <ApprovalCard>, present while or after the run waits for a person. */
  approval?: React.ReactNode;
  /** A <RunRecord>, present once there is something to record. */
  record?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`${s.window} ${className ?? ""}`}>
      <div className={s.bar}>
        <span className={s.barTitle}>
          {title}
          {subtitle && <span className={s.barSub}> · {subtitle}</span>}
        </span>
        <span role="status" aria-live="polite">
          {status ? (
            <StatusPill status={status} size="lg">
              {statusLabel}
            </StatusPill>
          ) : (
            <span className={s.eyebrow}>Not started</span>
          )}
        </span>
      </div>

      <div className={s.canvas}>
        <ol
          className={s.flow}
          aria-label="Steps"
          style={{ "--steps": steps.length } as React.CSSProperties}
        >
          {steps.map((step, i) => (
            <li
              key={step.id}
              className={s.step}
              data-edge={i === 0 ? undefined : edgeInto(steps[i - 1].state, step.state)}
            >
              <WorkflowNode
                type={step.type}
                name={step.name}
                detail={step.detail}
                state={step.state}
                badge={step.badge}
              />
            </li>
          ))}
        </ol>

        <div className={s.cards}>
          {record && <div className={`${s.slotRecord} ${s.enter}`}>{record}</div>}
          {approval && <div className={`${s.slotApproval} ${s.enter}`}>{approval}</div>}
        </div>
      </div>

      {footer && <div className={s.foot}>{footer}</div>}
    </div>
  );
}
