"use client";

import { useCallback, useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import type { Edge, Node } from "@xyflow/react";
import { ArrowLeft, ChevronRight } from "lucide-react";
import ApprovalCard from "@/components/run/ApprovalCard";
import RunWindow, { RunRecord, type RecordLine, type RunStep } from "@/components/run/RunWindow";
import type { StepState, StepType } from "@/components/run/WorkflowNode";
import Button from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import { EmptyState, ErrorState, Skeleton, StatusPill, type Status } from "@/components/ui/Display";
import { Field, Textarea } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import type { WorkflowNodeData, WorkflowRun } from "@/types";
import { approvalOpen, clock, dateTime, detailFor, elapsed, orderSteps, runIsLive } from "./runSteps";

/** A run's overall state as a status pill. */
function runStatus(run: WorkflowRun): { status: Status; label: string } {
  switch (run.status) {
    case "completed":
      return { status: "done", label: "Completed" };
    case "paused":
      return approvalOpen(run) ? { status: "waiting", label: "Waiting for approval" } : { status: "skipped", label: "Timed out" };
    case "error":
      return run.hitl_response?.action === "reject"
        ? { status: "rejected", label: "Rejected" }
        : { status: "rejected", label: "Failed" };
    case "running":
    case "pending":
    default:
      return runIsLive(run) ? { status: "running", label: "Running" } : { status: "skipped", label: "Not finished" };
  }
}

function decisionText(run: WorkflowRun): string | null {
  const r = run.hitl_response;
  if (!r) return null;
  const when = r.responded_at ? clock(new Date(r.responded_at)) : "";
  return `${r.action === "approve" ? "Approved" : "Rejected"}${when ? ` at ${when}` : ""}`;
}

/** One past run, in the run window. */
function RunDetail({
  run,
  nodes,
  edges,
  workflowId,
  onChanged,
}: {
  run: WorkflowRun;
  nodes: Node[];
  edges: Edge[];
  workflowId: string;
  onChanged: () => void;
}) {
  const toast = useToast();
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState<"approve" | "reject" | null>(null);
  const ordered = orderSteps(nodes, edges);
  const open = approvalOpen(run);
  // nothing more will happen: it ended, its approval timed out, or it was cut off
  const finished =
    run.status === "completed" || run.status === "error" || (run.status === "paused" ? !open : !runIsLive(run));
  const decidedAt = run.hitl_response?.responded_at ? clock(new Date(run.hitl_response.responded_at)) : undefined;

  const steps: RunStep[] = ordered.map((n) => {
    const data = (n.data || {}) as WorkflowNodeData;
    const type = ((data.type || n.type) as StepType) || "agent";
    const st = run.node_states?.[n.id]?.status as string | undefined;
    let state: StepState = finished ? "skipped" : "todo";
    let badge: string | undefined;
    if (run.status === "paused" && run.hitl_node_id === n.id) {
      state = open ? "waiting" : "rejected";
      if (!open) badge = "Timed out";
    }
    else if (st === "completed") {
      state = "done";
      if (type === "approval" && run.hitl_response?.action === "approve" && run.hitl_node_id === n.id)
        badge = `Approved${decidedAt ? ` ${decidedAt}` : ""}`;
    } else if (st === "error") {
      state = "rejected";
      // an approval step errors on a rejection, or when nobody decided in time
      if (run.hitl_node_id === n.id)
        badge = run.hitl_response?.action === "reject" ? `Rejected${decidedAt ? ` ${decidedAt}` : ""}` : "Timed out";
    } else if (st === "running" || st === "paused") state = st === "paused" ? "waiting" : "running";
    else if (type === "start") {
      state = "done";
      badge = "Started";
    } else if (type === "end" && run.status === "completed") {
      state = "done";
      badge = "Completed";
    }
    return { id: n.id, type, name: (data.label as string) || type, detail: detailFor(data), state, badge };
  });

  const lines: RecordLine[] = ordered
    .filter((n) => run.node_states?.[n.id])
    .map((n) => {
      const ns = run.node_states[n.id];
      const label = ((n.data as WorkflowNodeData)?.label as string) || n.id;
      const isDecision = run.hitl_node_id === n.id && run.hitl_response;
      const timedOut = run.hitl_node_id === n.id && !run.hitl_response && ns.status === "error";
      return {
        label: isDecision
          ? `${label} · ${run.hitl_response!.action === "approve" ? "approved" : "rejected"}`
          : timedOut
            ? `${label} · timed out`
            : label,
        value: ns.finished_at ? clock(new Date(ns.finished_at)) : ns.status === "running" ? "running" : undefined,
        tone: ns.status === "error" ? "no" : isDecision && run.hitl_response!.action === "approve" ? "ok" : ns.status === "running" ? "pending" : undefined,
      };
    });

  async function decide(action: "approve" | "reject") {
    setBusy(action);
    try {
      await api(`/api/workflows/${workflowId}/runs/${run.id}/hitl-respond`, {
        method: "POST",
        body: JSON.stringify({ action, comment: comment || undefined }),
      });
      toast({ title: action === "approve" ? "Approved" : "Rejected", description: "The decision is saved with the run.", tone: "success" });
      onChanged();
    } catch (e) {
      toast({
        title: "The decision couldn’t be sent",
        description: e instanceof Error ? e.message : String(e),
        tone: "error",
      });
    } finally {
      setBusy(null);
    }
  }

  const st = runStatus(run);
  const request = run.hitl_request;
  const approvalIndex = request ? ordered.findIndex((n) => n.id === request.node_id) : -1;

  return (
    <div className="grid gap-4">
      <RunWindow
        title={`Run ${run.id}`}
        subtitle={dateTime(run.started_at)}
        status={st.status}
        statusLabel={st.label}
        steps={steps}
        approval={
          request ? (
            <ApprovalCard
              question={((ordered[approvalIndex]?.data as WorkflowNodeData | undefined)?.label as string) || "Approval"}
              prompt={request.prompt}
              meta={approvalIndex >= 0 ? `Step ${approvalIndex + 1} of ${ordered.length}` : undefined}
              state={
                run.status === "paused"
                  ? open
                    ? "waiting"
                    : "expired"
                  : run.hitl_response?.action === "reject"
                    ? "rejected"
                    : run.hitl_response
                      ? "approved"
                      : "expired"
              }
              decidedAt={decidedAt}
              busy={busy}
              onApprove={open ? () => decide("approve") : undefined}
              onReject={open ? () => decide("reject") : undefined}
            >
              {run.hitl_response?.comment && (
                <p className="mt-3 rounded-lg bg-sunken px-3 py-2 text-[13px] leading-[18px] text-ink-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-mute">Comment · </span>
                  {run.hitl_response.comment}
                </p>
              )}
              {open && (
                <Field label="Comment" optional className="mt-3">
                  <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Add a note for the run record" className="!min-h-[64px]" />
                </Field>
              )}
            </ApprovalCard>
          ) : undefined
        }
        record={lines.length > 0 ? <RunRecord lines={lines} saved footer={`Took ${elapsed(run.started_at, run.finished_at)}`} /> : undefined}
      />

      {run.error && (
        <div role="alert" className="rounded-xl border border-[rgba(194,70,61,0.3)] bg-[var(--no-bg)] p-4">
          <h3 className="mb-1 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--no-ink)]">What went wrong</h3>
          <p className="whitespace-pre-wrap font-mono text-[12px] leading-[18px] text-[var(--no-ink)]">{run.error}</p>
        </div>
      )}
      {run.output && (
        <div className="rounded-xl border border-rule bg-surface p-4">
          <h3 className="mb-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-mute">Final output</h3>
          <div className="prose prose-sm max-h-72 max-w-none overflow-y-auto text-[13px] leading-5 text-ink-2 prose-headings:text-[14px] prose-headings:font-medium prose-strong:font-medium prose-strong:text-ink">
            <ReactMarkdown>{run.output}</ReactMarkdown>
          </div>
        </div>
      )}
      {run.input_text && (
        <div className="rounded-xl border border-rule bg-surface p-4">
          <h3 className="mb-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-mute">Input</h3>
          <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap font-mono text-[12px] leading-[18px] text-ink-2">{run.input_text}</pre>
        </div>
      )}
    </div>
  );
}

/**
 * Past runs of this workflow, newest first. Selecting one shows it in the run
 * window; a run still waiting for a person can be decided here.
 */
export default function RunHistory({
  open,
  onClose,
  workflowId,
  workflowName,
  nodes,
  edges,
  initialRunId,
}: {
  open: boolean;
  onClose: () => void;
  workflowId: string;
  workflowName: string;
  nodes: Node[];
  edges: Edge[];
  initialRunId?: string | null;
}) {
  const [runs, setRuns] = useState<WorkflowRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<string | null>(initialRunId ?? null);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const data = await api<{ runs: WorkflowRun[] }>(`/api/workflows/${workflowId}/runs`);
      const sorted = [...data.runs].sort((a, b) => (b.started_at || "").localeCompare(a.started_at || ""));
      setRuns(sorted);
    } catch (e) {
      console.error("Failed to load runs:", e);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [workflowId]);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    load();
  }, [open, load]);

  useEffect(() => {
    if (initialRunId) setSelected(initialRunId);
  }, [initialRunId]);

  // while a run is still going or waiting, keep the list current so it reaches its end state here
  const live = runs.some((r) => runIsLive(r) || approvalOpen(r));
  useEffect(() => {
    if (!open || !live) return;
    const t = window.setInterval(load, 2000);
    return () => window.clearInterval(t);
  }, [open, live, load]);

  const run = runs.find((r) => r.id === selected) ?? null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={run ? "Run" : "Runs"}
      description={run ? workflowName : `Every run of ${workflowName}, newest first.`}
      size="lg"
      footer={
        run ? (
          <Button variant="secondary" icon={<ArrowLeft strokeWidth={1.5} />} onClick={() => setSelected(null)}>
            All runs
          </Button>
        ) : undefined
      }
    >
      {failed ? (
        <ErrorState
          title="Runs couldn’t load"
          action={
            <Button variant="secondary" onClick={() => { setLoading(true); load(); }}>
              Try again
            </Button>
          }
        />
      ) : loading ? (
        <div className="grid gap-2" aria-label="Loading runs">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height={52} radius={10} />
          ))}
        </div>
      ) : run ? (
        <RunDetail run={run} nodes={nodes} edges={edges} workflowId={workflowId} onChanged={load} />
      ) : runs.length === 0 ? (
        <EmptyState title="No runs yet">Press Run in the toolbar. Each run is saved here with its steps and decisions.</EmptyState>
      ) : (
        <ul className="grid gap-1.5">
          {runs.map((r) => {
            const st = runStatus(r);
            const decision = decisionText(r);
            return (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => setSelected(r.id)}
                  className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-rule bg-surface px-4 py-3 text-left transition-colors duration-[120ms] hover:border-rule-2 hover:bg-paper-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  <StatusPill status={st.status}>{st.label}</StatusPill>
                  <span className="font-mono text-[12px] text-ink tabular">{dateTime(r.started_at)}</span>
                  <span className="font-mono text-[12px] text-mute tabular">{elapsed(r.started_at, r.finished_at)}</span>
                  {decision && <span className="text-[13px] text-ink-2">{decision}</span>}
                  <ChevronRight className="ml-auto h-4 w-4 text-mute" strokeWidth={1.5} aria-hidden="true" />
                  <span className="sr-only">Open this run</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Dialog>
  );
}
