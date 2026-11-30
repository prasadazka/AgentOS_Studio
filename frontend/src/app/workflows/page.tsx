"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import {
  Badge,
  EmptyState,
  ErrorState,
  PageBody,
  PageHeader,
  Skeleton,
  StatusPill,
  Table,
  Td,
  Th,
  cellClass,
} from "@/components/ui/Display";
import { SearchInput } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import Tooltip from "@/components/ui/Tooltip";
import { api } from "@/lib/api";
import type { Workflow } from "@/types";

function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** A workflow's state: run states get a status pill, the rest a plain badge. */
function WorkflowStatus({ status }: { status: string }) {
  switch (status) {
    case "running":
      return <StatusPill status="running" />;
    case "completed":
      return <StatusPill status="done">Completed</StatusPill>;
    case "error":
      return <StatusPill status="rejected">Failed</StatusPill>;
    case "ready":
      return <Badge tone="outline">Ready</Badge>;
    default:
      return <Badge>Draft</Badge>;
  }
}

export default function WorkflowsPage() {
  const toast = useToast();
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Workflow | null>(null);

  useEffect(() => {
    loadWorkflows();
  }, []);

  async function loadWorkflows() {
    setFailed(false);
    try {
      const data = await api<{ workflows: Workflow[] }>("/api/workflows");
      setWorkflows(data.workflows);
    } catch (e) {
      console.error("Failed to load workflows:", e);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  function handleDelete(id: string) {
    const wf = workflows.find((w) => w.id === id);
    if (wf) setDeleteTarget(wf);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await api(`/api/workflows/${deleteTarget.id}`, { method: "DELETE" });
      setWorkflows((prev) => prev.filter((w) => w.id !== deleteTarget.id));
      toast({ title: `${deleteTarget.name} deleted` });
    } catch (e) {
      toast({
        title: `${deleteTarget.name} couldn’t be deleted`,
        description: e instanceof Error ? e.message : String(e),
        tone: "error",
      });
    } finally {
      setDeleteTarget(null);
    }
  }

  const filtered = workflows.filter((w) =>
    w.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageBody>
      <PageHeader
        title="Workflows"
        description="The steps a run follows: agents, tools, conditions, and the approvals a person makes."
        actions={
          <>
            <SearchInput
              label="Search workflows"
              placeholder="Search workflows"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-64"
            />
            <Button href="/workflows/new" icon={<Plus strokeWidth={1.5} />}>
              New workflow
            </Button>
          </>
        }
      />

      {failed ? (
        <ErrorState
          title="Workflows couldn’t load"
          action={
            <Button variant="secondary" onClick={() => { setLoading(true); loadWorkflows(); }}>
              Try again
            </Button>
          }
        />
      ) : !loading && workflows.length === 0 ? (
        <EmptyState
          title="No workflows yet"
          action={
            <Button href="/workflows/new" icon={<Plus strokeWidth={1.5} />}>
              New workflow
            </Button>
          }
        >
          Lay out the steps once, on a canvas. Agents do the work, and the run stops for a person at each approval step.
        </EmptyState>
      ) : (
        <Table label="Workflows" stack>
          <thead>
            <tr>
              <Th>Workflow</Th>
              <Th numeric>Steps</Th>
              <Th>Status</Th>
              <Th>Updated</Th>
              <Th>
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [0, 1, 2].map((i) => (
                <tr key={i}>
                  <Td className={cellClass.full}>
                    <Skeleton width={180} height={12} />
                    <Skeleton width="55%" height={10} className="mt-2" />
                  </Td>
                  <Td numeric><Skeleton width={20} className="ml-auto" /></Td>
                  <Td><Skeleton width={60} height={20} /></Td>
                  <Td><Skeleton width={90} /></Td>
                  <Td />
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <Td colSpan={5} className={`${cellClass.full} !py-10 text-center text-ink-2`}>
                  No workflows match “{search}”.
                </Td>
              </tr>
            ) : (
              filtered.map((wf) => (
                <tr key={wf.id}>
                  <Td className={`${cellClass.full} ${cellClass.tight}`}>
                    <Link href={`/workflows/${wf.id}`} className={cellClass.link}>
                      {wf.name}
                    </Link>
                    <span className={cellClass.sub}>{wf.description || "No description."}</span>
                  </Td>
                  <Td numeric data-label="Steps">
                    {wf.graph_json?.nodes?.length || 0}
                  </Td>
                  <Td data-label="Status">
                    <WorkflowStatus status={wf.status} />
                  </Td>
                  <Td mono muted data-label="Updated">
                    {formatDate(wf.updated_at)}
                  </Td>
                  <Td>
                    <div className={cellClass.actions}>
                      <Button variant="secondary" size="sm" href={`/workflows/${wf.id}`} aria-label={`Open ${wf.name}`}>
                        Open
                      </Button>
                      <Tooltip content="Delete workflow">
                        <Button
                          variant="ghost"
                          size="sm"
                          iconOnly
                          aria-label={`Delete ${wf.name}`}
                          icon={<Trash2 strokeWidth={1.5} />}
                          onClick={() => handleDelete(wf.id)}
                        />
                      </Tooltip>
                    </div>
                  </Td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete this workflow?"
        message={`${deleteTarget?.name ?? "This workflow"} and its run history will be deleted. This can’t be undone.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </PageBody>
  );
}
