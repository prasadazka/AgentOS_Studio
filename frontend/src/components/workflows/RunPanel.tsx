"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import type { Edge, Node } from "@xyflow/react";
import { Check, ChevronDown, Copy, Download, FileText, X } from "lucide-react";
import ApprovalCard from "@/components/run/ApprovalCard";
import RunWindow, { RunRecord, type RecordLine, type RunStep } from "@/components/run/RunWindow";
import type { StepState, StepType } from "@/components/run/WorkflowNode";
import Button from "@/components/ui/Button";
import { Field, Textarea } from "@/components/ui/Field";
import type { Status } from "@/components/ui/Display";
import type { DebugEvent, RunNodeState, WorkflowNodeData } from "@/types";

/*
 * The run view: the run window on live run data, replacing the old run log
 * and approval dialog. It only reads the page's run state; the event stream
 * and the approve/reject call stay in the page.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

interface RunFile {
  filename: string;
  relpath: string;
  file_size: number;
  modified_at: string;
}

interface HitlRequest {
  type: string;
  prompt: string;
  node_id: string;
  context?: Record<string, unknown>;
}

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function formatMs(ms: number): string {
  return ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(1)}s`;
}

function clock(): string {
  return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
}

/** The graph's steps in run order: from Start along the connections, then anything left by position. */
function orderSteps(nodes: Node[], edges: Edge[]): Node[] {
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

function detailFor(data: WorkflowNodeData): string | undefined {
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

function StepOutput({ name, state }: { name: string; state: RunNodeState }) {
  const [copied, setCopied] = useState(false);
  return (
    <details className="group rounded-lg border border-rule bg-surface">
      <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-lg px-3 text-[13px] text-ink hover:bg-paper-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink [&::-webkit-details-marker]:hidden">
        <ChevronDown className="h-4 w-4 -rotate-90 text-mute transition-transform group-open:rotate-0" strokeWidth={1.5} aria-hidden="true" />
        <span className="flex-1 truncate font-medium">{name}</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-mute">Output</span>
      </summary>
      <div className="relative border-t border-rule px-3 py-3">
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          className="!absolute right-2 top-2"
          aria-label={copied ? "Copied" : `Copy the output of ${name}`}
          icon={copied ? <Check strokeWidth={1.5} /> : <Copy strokeWidth={1.5} />}
          onClick={() => {
            navigator.clipboard.writeText(state.output || "");
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        />
        <div className="prose prose-sm max-h-60 max-w-none overflow-y-auto pr-10 text-[13px] leading-5 text-ink-2 prose-headings:text-[14px] prose-headings:font-medium prose-strong:font-medium prose-strong:text-ink">
          <ReactMarkdown>{state.output || ""}</ReactMarkdown>
        </div>
      </div>
    </details>
  );
}

export default function RunPanel({
  workflowName,
  graphNodes,
  graphEdges,
  nodeStatuses,
  runStatus,
  output,
  error,
  hitlRequest,
  onRespond,
  debugEvents,
  onClose,
  workflowId,
  runId,
  debugOpen,
}: {
  /** The debug log is open on the right: leave room for it on wide screens. */
  debugOpen?: boolean;
  workflowName: string;
  graphNodes: Node[];
  graphEdges: Edge[];
  nodeStatuses: Record<string, RunNodeState>;
  runStatus: string;
  output: string;
  error?: string;
  hitlRequest: HitlRequest | null;
  onRespond: (action: "approve" | "reject", comment?: string) => Promise<void> | void;
  debugEvents: DebugEvent[];
  onClose: () => void;
  workflowId: string;
  runId: string;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState<"approve" | "reject" | null>(null);
  // The last decision made here, so the card can show it once the run moves on.
  const [decision, setDecision] = useState<{ nodeId: string; action: "approve" | "reject"; at: string; request: HitlRequest } | null>(null);
  const approveRef = useRef<HTMLButtonElement>(null);
  const [runFiles, setRunFiles] = useState<RunFile[]>([]);
  const [filesLoading, setFilesLoading] = useState(false);

  const finished = runStatus === "completed" || runStatus === "error";

  // When the run completes, fetch generated files (as the old run log did).
  useEffect(() => {
    if (runStatus !== "completed" || !workflowId || !runId) return;
    let cancelled = false;
    setFilesLoading(true);
    fetch(`${API_URL}/api/workflows/${workflowId}/runs/${runId}/files`)
      .then((r) => (r.ok ? r.json() : { files: [] }))
      .then((data) => {
        if (!cancelled) setRunFiles(data.files || []);
      })
      .catch(() => {
        if (!cancelled) setRunFiles([]);
      })
      .finally(() => {
        if (!cancelled) setFilesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [runStatus, workflowId, runId]);

  // A new request for approval: open the panel and bring the decision to the keyboard.
  useEffect(() => {
    if (!hitlRequest) return;
    setCollapsed(false);
    setComment("");
    const t = setTimeout(() => {
      approveRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      approveRef.current?.focus({ preventScroll: true });
    }, 350);
    return () => clearTimeout(t);
  }, [hitlRequest]);

  const durations = useMemo(() => {
    const out: Record<string, number> = {};
    debugEvents.forEach((ev) => {
      const ms = ev.data?.duration_ms;
      if (ev.event === "node_output" && ev.node_id && typeof ms === "number") out[ev.node_id] = ms;
    });
    return out;
  }, [debugEvents]);

  const ordered = useMemo(() => orderSteps(graphNodes, graphEdges), [graphNodes, graphEdges]);
  const labelOf = (id: string) =>
    ((graphNodes.find((n) => n.id === id)?.data as WorkflowNodeData | undefined)?.label as string) || id;

  const steps: RunStep[] = ordered.map((n) => {
    const data = (n.data || {}) as WorkflowNodeData;
    const type = ((data.type || n.type) as StepType) || "agent";
    const st = nodeStatuses[n.id]?.status;
    let state: StepState = "todo";
    let badge: string | undefined;
    if (hitlRequest?.node_id === n.id) state = "waiting";
    else if (decision?.nodeId === n.id && decision.action === "reject") {
      state = "rejected";
      badge = `Rejected ${decision.at}`;
    } else if (!st && type === "start" && runStatus) {
      // The stream reports agent, tool and approval steps; Start and End follow from the run itself.
      state = "done";
      badge = "Started";
    } else if (!st && type === "end" && runStatus === "completed") {
      state = "done";
      badge = "Completed";
    } else if (st === "running") state = "running";
    else if (st === "error") state = "rejected";
    else if (st === "completed") {
      state = "done";
      if (type === "approval" && decision?.nodeId === n.id) badge = `Approved ${decision.at}`;
      else if (type === "start") badge = "Started";
      else if (type === "end") badge = "Completed";
      else if (durations[n.id] !== undefined) badge = formatMs(durations[n.id]);
    }
    return { id: n.id, type, name: (data.label as string) || type, detail: detailFor(data), state, badge };
  });

  const rejected = decision?.action === "reject";
  const status: Status =
    runStatus === "paused"
      ? "waiting"
      : runStatus === "completed"
        ? "done"
        : runStatus === "error"
          ? "rejected"
          : "running";
  const statusLabel =
    runStatus === "paused"
      ? "Paused for approval"
      : runStatus === "completed"
        ? "Completed"
        : runStatus === "error"
          ? rejected
            ? "Rejected"
            : "Failed"
          : "Running";

  async function respond(action: "approve" | "reject") {
    if (!hitlRequest) return;
    const request = hitlRequest;
    setBusy(action);
    try {
      await onRespond(action, comment || undefined);
      setDecision({ nodeId: request.node_id, action, at: clock(), request });
    } finally {
      setBusy(null);
    }
  }

  const shownRequest = hitlRequest ?? decision?.request ?? null;
  const approvalStepIndex = shownRequest ? ordered.findIndex((n) => n.id === shownRequest.node_id) : -1;
  const context = shownRequest?.context?.current_output ? String(shownRequest.context.current_output) : "";

  const approval = shownRequest ? (
    <ApprovalCard
      question={labelOf(shownRequest.node_id)}
      prompt={shownRequest.prompt}
      meta={approvalStepIndex >= 0 ? `Step ${approvalStepIndex + 1} of ${ordered.length}` : undefined}
      state={hitlRequest ? "waiting" : decision?.action === "reject" ? "rejected" : "approved"}
      decidedAt={decision?.at}
      busy={busy}
      approveRef={approveRef}
      onApprove={hitlRequest ? () => respond("approve") : undefined}
      onReject={hitlRequest ? () => respond("reject") : undefined}
    >
      {context && (
        <div className="mt-3">
          <p className="mb-1 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-mute">
            From the previous step
          </p>
          <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded-lg bg-sunken p-3 font-mono text-[12px] leading-[18px] text-ink-2">
            {context}
          </pre>
        </div>
      )}
      {hitlRequest && (
        <Field label="Comment" optional className="mt-3">
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a note for the run record"
            className="!min-h-[64px]"
          />
        </Field>
      )}
    </ApprovalCard>
  ) : undefined;

  const started = steps.filter((s) => s.state !== "todo");
  const lines: RecordLine[] = started.map((s) => ({
    label: s.name,
    value:
      s.state === "running"
        ? "running"
        : s.state === "waiting"
          ? "waiting"
          : s.badge && s.badge !== "Started" && s.badge !== "Completed"
            ? s.badge.replace(/^(Approved|Rejected) /, "")
            : undefined,
    tone:
      s.state === "running" || s.state === "waiting"
        ? "pending"
        : s.state === "rejected"
          ? "no"
          : s.type === "approval" && s.state === "done" && decision
            ? "ok"
            : undefined,
  }));

  const outputs = ordered.filter((n) => nodeStatuses[n.id]?.output?.trim());

  return (
    <section
      aria-label="Run"
      className={`absolute inset-x-0 bottom-0 z-20 flex max-h-[78%] flex-col border-t border-rule bg-paper shadow-elevated ${debugOpen ? "lg:right-[420px]" : ""}`}
    >
      <div className="flex h-11 shrink-0 items-center gap-3 border-b border-rule bg-surface px-4">
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-2">Run</span>
        {runId && <span className="hidden font-mono text-[12px] text-mute sm:inline">{runId}</span>}
        <span className="ml-auto flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed((v) => !v)}
            aria-expanded={!collapsed}
            icon={<ChevronDown strokeWidth={1.5} className={collapsed ? "rotate-180" : ""} />}
          >
            {collapsed ? "Show" : "Hide"}
          </Button>
          {finished && (
            <Button variant="ghost" size="sm" iconOnly aria-label="Close the run view" icon={<X strokeWidth={1.5} />} onClick={onClose} />
          )}
        </span>
      </div>

      {!collapsed && (
        <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
          <RunWindow
            title={workflowName}
            status={status}
            statusLabel={statusLabel}
            steps={steps}
            approval={approval}
            record={
              lines.length > 0 ? (
                <RunRecord
                  lines={lines}
                  saved={finished}
                  footer={
                    runStatus === "completed" && runFiles.length > 0
                      ? runFiles.map((f) => f.relpath).join(" · ")
                      : undefined
                  }
                />
              ) : undefined
            }
          />

          {(outputs.length > 0 || (output && finished) || error || (runStatus === "completed" && (filesLoading || runFiles.length > 0))) && (
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {outputs.length > 0 && (
                <div>
                  <h3 className="mb-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-mute">Step outputs</h3>
                  <div className="grid gap-2">
                    {outputs.map((n) => (
                      <StepOutput key={n.id} name={labelOf(n.id)} state={nodeStatuses[n.id]} />
                    ))}
                  </div>
                </div>
              )}

              <div className="grid content-start gap-4">
                {error && (
                  <div role="alert" className="rounded-xl border border-[rgba(194,70,61,0.3)] bg-[var(--no-bg)] p-4">
                    <h3 className="mb-1 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--no-ink)]">
                      {rejected ? "Rejected" : "What went wrong"}
                    </h3>
                    <p className="whitespace-pre-wrap font-mono text-[12px] leading-[18px] text-[var(--no-ink)]">{error}</p>
                  </div>
                )}

                {output && finished && (
                  <div className="rounded-xl border border-rule bg-surface p-4">
                    <h3 className="mb-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-mute">Final output</h3>
                    <div className="prose prose-sm max-h-72 max-w-none overflow-y-auto text-[13px] leading-5 text-ink-2 prose-headings:text-[14px] prose-headings:font-medium prose-strong:font-medium prose-strong:text-ink">
                      <ReactMarkdown>{output}</ReactMarkdown>
                    </div>
                  </div>
                )}

                {runStatus === "completed" && (filesLoading || runFiles.length > 0) && (
                  <div className="rounded-xl border border-rule bg-surface p-4">
                    <h3 className="mb-2 flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-mute">
                      <FileText className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                      Files from this run {runFiles.length > 0 && `(${runFiles.length})`}
                    </h3>
                    {filesLoading ? (
                      <div className="grid gap-2" aria-label="Loading files">
                        <span className="h-9 animate-pulse rounded-lg bg-sunken motion-reduce:animate-none" />
                      </div>
                    ) : (
                      <ul className="grid gap-1">
                        {runFiles.map((f) => (
                          <li key={f.relpath}>
                            <a
                              href={`${API_URL}/api/workflows/${workflowId}/runs/${runId}/files/download/${encodeURIComponent(f.relpath)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex min-h-9 items-center gap-2 rounded-lg border border-rule px-3 text-[13px] text-ink transition-colors hover:bg-paper-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                            >
                              <FileText className="h-4 w-4 shrink-0 text-mute" strokeWidth={1.5} aria-hidden="true" />
                              <span className="flex-1 truncate font-mono text-[12px]">{f.relpath}</span>
                              <span className="font-mono text-[11px] text-mute tabular">{formatBytes(f.file_size)}</span>
                              <Download className="h-4 w-4 shrink-0 text-ink-2" strokeWidth={1.5} aria-hidden="true" />
                              <span className="sr-only">Download</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
