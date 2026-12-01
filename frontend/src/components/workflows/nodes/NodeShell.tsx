"use client";

import WorkflowNode, { type StepState, type StepType } from "@/components/run/WorkflowNode";
import NodeDeleteButton from "./NodeDeleteButton";

/** The run state the canvas passes in (data._runStatus), as a step state. */
function stepState(status?: string): StepState {
  switch (status) {
    case "running":
      return "running";
    case "completed":
      return "done";
    case "error":
      return "rejected";
    case "pending":
      return "todo";
    case "paused":
      return "waiting";
    default:
      return "idle";
  }
}

/** Connection handles: small ink dots with a white ring. */
export function handleClass(): string {
  return "!h-2.5 !w-2.5 !border-2 !border-[var(--surface)] !bg-[var(--ink-2)]";
}

/**
 * A node on the builder canvas: the shared Sydiqa workflow node, plus its
 * connection handles and a delete control that shows on hover, on keyboard
 * focus and when the node is selected.
 */
export default function NodeShell({
  type,
  name,
  detail,
  typeLabel,
  nodeId,
  deleteLabel,
  status,
  selected,
  handles,
}: {
  type: StepType;
  name: string;
  detail?: string;
  typeLabel?: string;
  nodeId: string;
  deleteLabel: string;
  status?: string;
  selected?: boolean;
  handles?: React.ReactNode;
}) {
  return (
    <div className="group relative w-[232px]">
      <WorkflowNode
        type={type}
        name={name}
        detail={detail}
        typeLabel={typeLabel}
        state={stepState(status)}
        selected={selected}
      />
      <NodeDeleteButton nodeId={nodeId} label={deleteLabel} visible={selected} />
      {handles}
    </div>
  );
}
