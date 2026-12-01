import { Bot, Flag, GitFork, Play, UserCheck, Wrench, type LucideIcon } from "lucide-react";
import { StatusPill, type Status } from "@/components/ui/Display";
import s from "./run.module.css";

export type StepType = "start" | "agent" | "tool" | "condition" | "approval" | "end";
/** idle: outside a run (the builder). todo: in a run, not reached yet. */
export type StepState = "idle" | "todo" | "running" | "waiting" | "done" | "rejected" | "skipped";

export const STEP_ICON: Record<StepType, LucideIcon> = {
  start: Play,
  agent: Bot,
  tool: Wrench,
  condition: GitFork,
  approval: UserCheck,
  end: Flag,
};

export const STEP_LABEL: Record<StepType, string> = {
  start: "Start",
  agent: "Agent",
  tool: "Tool",
  condition: "Condition",
  approval: "Approval",
  end: "End",
};

const PILL: Partial<Record<StepState, Status>> = {
  running: "running",
  waiting: "waiting",
  done: "done",
  rejected: "rejected",
  skipped: "skipped",
};

const PILL_TEXT: Partial<Record<StepState, string>> = {
  running: "Running",
  waiting: "Waiting",
  done: "Done",
  rejected: "Rejected",
  skipped: "Not run",
};

/**
 * One step of a workflow: a white card with an icon tile in the step colour,
 * a mono type label and the step name. While a run is on, a status pill sits
 * on its top edge.
 */
export default function WorkflowNode({
  type,
  name,
  detail,
  state = "idle",
  badge,
  selected,
  typeLabel,
  className,
}: {
  type: StepType;
  name: string;
  /** Replaces the mono type label, e.g. "Approval · auto". */
  typeLabel?: string;
  detail?: string;
  state?: StepState;
  /** Pill text, e.g. "4.1s" or "Approved 14:02". Defaults to the state's name. */
  badge?: string;
  selected?: boolean;
  className?: string;
}) {
  const Icon = STEP_ICON[type];
  const pill = PILL[state];
  const pillText = badge ?? PILL_TEXT[state];
  return (
    <div
      className={`${s.node} ${className ?? ""}`}
      data-type={type}
      data-state={state}
      data-selected={selected || undefined}
    >
      {pill && (
        <StatusPill status={pill} className={s.nodePill}>
          {pillText}
        </StatusPill>
      )}
      <span className={s.tile} aria-hidden="true">
        <Icon strokeWidth={1.5} />
      </span>
      <span className={s.nodeText}>
        <span className={s.nodeType}>{typeLabel ?? STEP_LABEL[type]}</span>
        <span className={s.nodeName}>{name}</span>
        {detail && <span className={s.nodeDetail}>{detail}</span>}
      </span>
      {state === "todo" && <span className={s.srOnly}>, not started</span>}
    </div>
  );
}
