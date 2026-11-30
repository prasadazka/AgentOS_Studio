import type { Edge, Node } from "@xyflow/react";
import type { WorkflowNodeData, WorkflowRun } from "@/types";

/** "412ms" or "4.1s". */
export function formatMs(ms: number): string {
  return ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(1)}s`;
}

/** "14:02", 24-hour. */
export function clock(date: Date = new Date()): string {
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
}

/** "Nov 30, 14:02". */
export function dateTime(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${clock(d)}`;
}

/** The time between two ISO stamps, as "4.1s" or "3m 12s". */
export function elapsed(from?: string | null, to?: string | null): string {
  if (!from || !to) return "—";
  const ms = new Date(to).getTime() - new Date(from).getTime();
  if (!Number.isFinite(ms) || ms < 0) return "—";
  if (ms < 60_000) return formatMs(ms);
  const m = Math.floor(ms / 60_000);
  const s = Math.round((ms % 60_000) / 1000);
  return `${m}m ${s}s`;
}

/** The graph's steps in run order: from Start along the connections, then anything left by position. */
export function orderSteps(nodes: Node[], edges: Edge[]): Node[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const next = new Map<string, string[]>();
  edges.forEach((e) => next.set(e.source, [...(next.get(e.source) ?? []), e.target]));
  const starts = nodes.filter((n) => (n.data as WorkflowNodeData)?.type === "start" || n.type === "start");
  const seen = new Set<string>();
  const out: Node[] = [];
  const queue = starts.map((n) => n.id);
  while (queue.length) {
    const id = queue.shift()!;
    if (seen.has(id) || !byId.has(id)) continue;
    seen.add(id);
    out.push(byId.get(id)!);
    (next.get(id) ?? []).forEach((t) => queue.push(t));
  }
  nodes
    .filter((n) => !seen.has(n.id))
    .sort((a, b) => (a.position?.x ?? 0) - (b.position?.x ?? 0))
    .forEach((n) => out.push(n));
  return out;
}

/** The second line of a step in the run window. */
export function detailFor(data: WorkflowNodeData): string | undefined {
  switch (data.type) {
    case "agent":
      return data.agentName || undefined;
    case "tool":
      return data.toolName || undefined;
    case "condition":
      return data.expression || undefined;
    case "approval":
      return data.autoApprove ? "Approves itself" : "Waits for a person";
    default:
      return undefined;
  }
}

/**
 * Whether a paused run can still be decided. The approval step waits only for its
 * timeout (300s unless the step sets one); after that, or once its step has moved
 * on, a decision would change nothing.
 */
export function approvalOpen(run: WorkflowRun, now: number = Date.now()): boolean {
  if (run.status !== "paused" || !run.hitl_node_id) return false;
  const step = run.node_states?.[run.hitl_node_id];
  if (step && step.status !== "paused") return false;
  const since = new Date(step?.finished_at || run.started_at).getTime();
  const timeout = Number(run.hitl_request?.timeout) || 300;
  return now - since < timeout * 1000;
}

/** A run still reported as going after an hour was cut off (a restart, or its window closed). */
export function runIsLive(run: WorkflowRun, now: number = Date.now()): boolean {
  return (run.status === "running" || run.status === "pending") && now - new Date(run.started_at).getTime() < 60 * 60 * 1000;
}
