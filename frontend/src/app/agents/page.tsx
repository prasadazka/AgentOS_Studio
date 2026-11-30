"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare, Plus, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import {
  Badge,
  EmptyState,
  ErrorState,
  PageBody,
  PageHeader,
  Skeleton,
  Table,
  Td,
  Th,
  cellClass,
} from "@/components/ui/Display";
import { SearchInput } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import Tooltip from "@/components/ui/Tooltip";
import { api } from "@/lib/api";
import type { Agent } from "@/types";

/** "Nov 26, 2026" */
function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** First sentence of the instructions, as a one-line description. */
function describe(agent: Agent): string {
  const text = (agent.system_prompt ?? "").replace(/\s+/g, " ").trim();
  if (!text) return "No instructions yet.";
  const sentence = text.split(/(?<=\.)\s/)[0];
  return sentence.length > 140 ? sentence.slice(0, 137) + "…" : sentence;
}

export default function AgentsPage() {
  const toast = useToast();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  useEffect(() => {
    loadAgents();
  }, []);

  async function loadAgents() {
    setFailed(false);
    try {
      const data = await api<{ agents: Agent[] }>("/api/agents");
      setAgents(data.agents);
    } catch (e) {
      console.error("Failed to load agents:", e);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  function handleDelete(name: string) {
    setDeleteTarget(name);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await api(`/api/agents/${deleteTarget}`, { method: "DELETE" });
      setAgents((prev) => prev.filter((a) => a.name !== deleteTarget));
      toast({ title: `${deleteTarget} deleted` });
    } catch (e) {
      toast({
        title: `${deleteTarget} couldn’t be deleted`,
        description: e instanceof Error ? e.message : String(e),
        tone: "error",
      });
    } finally {
      setDeleteTarget(null);
    }
  }

  const filtered = agents.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageBody>
      <PageHeader
        title="Agents"
        description="Each agent is a model with its own instructions and the tools it may use."
        actions={
          <>
            <SearchInput
              label="Search agents"
              placeholder="Search agents"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-64"
            />
            <Button href="/agents/new" icon={<Plus strokeWidth={1.5} />}>
              Create agent
            </Button>
          </>
        }
      />

      {failed ? (
        <ErrorState
          title="Agents couldn’t load"
          action={
            <Button variant="secondary" onClick={() => { setLoading(true); loadAgents(); }}>
              Try again
            </Button>
          }
        />
      ) : !loading && agents.length === 0 ? (
        <EmptyState
          title="No agents yet"
          action={
            <Button href="/agents/new" icon={<Plus strokeWidth={1.5} />}>
              Create agent
            </Button>
          }
        >
          An agent is a model with instructions and the tools it may use. Workflows and chats run on agents.
        </EmptyState>
      ) : (
        <Table label="Agents" stack="tablet">
          <thead>
            <tr>
              <Th>Agent</Th>
              <Th>Model</Th>
              <Th numeric>Tools</Th>
              <Th>Kind</Th>
              <Th>Updated</Th>
              <Th>
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [0, 1, 2, 3, 4].map((i) => (
                <tr key={i}>
                  <Td className={cellClass.full}>
                    <Skeleton width={140} height={12} />
                    <Skeleton width="60%" height={10} className="mt-2" />
                  </Td>
                  <Td><Skeleton width={90} /></Td>
                  <Td numeric><Skeleton width={20} className="ml-auto" /></Td>
                  <Td><Skeleton width={56} height={20} /></Td>
                  <Td><Skeleton width={90} /></Td>
                  <Td />
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <Td colSpan={6} className={`${cellClass.full} !py-10 text-center text-ink-2`}>
                  No agents match “{search}”.
                </Td>
              </tr>
            ) : (
              filtered.map((agent) => (
                <tr
                  // Names are not unique: a user config can shadow a default of
                  // the same name, so scope the key by origin.
                  key={`${agent.is_default ? "default" : "user"}:${agent.name}`}
                >
                  <Td className={`${cellClass.full} ${cellClass.tight}`}>
                    <Link href={`/agents/${agent.name}`} className={cellClass.link}>
                      {agent.name}
                    </Link>
                    <span className={cellClass.sub}>{describe(agent)}</span>
                  </Td>
                  <Td mono data-label="Model">
                    {agent.model}
                  </Td>
                  <Td numeric data-label="Tools">
                    {agent.tools.length}
                  </Td>
                  <Td data-label="Kind">
                    <Badge tone={agent.is_default ? "neutral" : "outline"}>
                      {agent.is_default ? "Built in" : "Custom"}
                    </Badge>
                  </Td>
                  <Td mono muted data-label="Updated">
                    {formatDate(agent.updated_at)}
                  </Td>
                  <Td>
                    <div className={cellClass.actions}>
                      <Button
                        variant="secondary"
                        size="sm"
                        href={`/agents/${agent.name}/chat`}
                        icon={<MessageSquare strokeWidth={1.5} />}
                        aria-label={`Chat with ${agent.name}`}
                      >
                        Chat
                      </Button>
                      {/* Built-in agents are protected, so only custom ones can be removed. */}
                      {!agent.is_default && (
                        <Tooltip content="Delete agent">
                          <Button
                            variant="ghost"
                            size="sm"
                            iconOnly
                            aria-label={`Delete ${agent.name}`}
                            icon={<Trash2 strokeWidth={1.5} />}
                            onClick={() => handleDelete(agent.name)}
                          />
                        </Tooltip>
                      )}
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
        title="Delete this agent?"
        message={`${deleteTarget} will be deleted. This can’t be undone.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </PageBody>
  );
}
