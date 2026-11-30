"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bot, FolderOpen, LayoutList, MessageSquare, Plus, Wrench } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import WorkflowActivityChart, {
  type ActivityPoint,
} from "@/components/dashboard/WorkflowActivityChart";
import Button from "@/components/ui/Button";
import { Card, EmptyState, ErrorState, PageBody, PageHeader, Skeleton } from "@/components/ui/Display";
import { api } from "@/lib/api";
import type { Agent, Project, Stats, Workflow, WorkflowRun } from "@/types";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Last seven days (oldest first), each at local midnight. */
function lastSevenDays(): Date[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (6 - i));
    return d;
  });
}

function bucketRunsByDay(runs: WorkflowRun[]): ActivityPoint[] {
  const days = lastSevenDays();
  const counts = new Array(days.length).fill(0);

  for (const run of runs) {
    const started = new Date(run.started_at);
    if (Number.isNaN(started.getTime())) continue;
    started.setHours(0, 0, 0, 0);
    const idx = days.findIndex((d) => d.getTime() === started.getTime());
    if (idx >= 0) counts[idx] += 1;
  }

  return days.map((d, i) => ({
    label: DAY_LABELS[d.getDay()],
    value: counts[i],
  }));
}

/** First sentence of the system prompt, as a one-line description. */
function describeAgent(agent: Agent): string {
  const firstLine = (agent.system_prompt ?? "")
    .split("\n")
    .map((l) => l.trim())
    .find((l) => l.length > 0);

  if (firstLine) {
    const sentence = firstLine.split(/(?<=\.)\s/)[0];
    return sentence.length > 120 ? sentence.slice(0, 117) + "..." : sentence;
  }
  return `${agent.model} · ${agent.tools.length} tools`;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [projectsThisWeek, setProjectsThisWeek] = useState<number | null>(null);
  const [activity, setActivity] = useState<ActivityPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [statsData, agentsData, projectsData, workflowsData] =
          await Promise.all([
            api<Stats>("/api/stats"),
            api<{ agents: Agent[] }>("/api/agents"),
            api<{ projects: Project[] }>("/api/projects"),
            api<{ workflows: Workflow[] }>("/api/workflows"),
          ]);

        // Runs live per-workflow, so the seven-day series is assembled client-side.
        const runLists = await Promise.all(
          workflowsData.workflows.map((w) =>
            api<{ runs: WorkflowRun[] }>(`/api/workflows/${w.id}/runs`)
              .then((r) => r.runs)
              .catch(() => [] as WorkflowRun[])
          )
        );

        if (cancelled) return;

        const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
        setStats(statsData);
        setAgents(agentsData.agents.slice(0, 4));
        setProjectsThisWeek(
          projectsData.projects.filter(
            (p) => new Date(p.created_at).getTime() >= weekAgo
          ).length
        );
        setActivity(bucketRunsByDay(runLists.flat()));
      } catch (e) {
        console.error("Failed to load dashboard:", e);
        if (!cancelled) {
          setActivity(bucketRunsByDay([]));
          setFailed(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const toolsPerCategory =
    stats && stats.total_categories > 0
      ? Math.round(stats.total_tools / stats.total_categories)
      : null;

  return (
    <PageBody>
      <PageHeader
        title="Dashboard"
        description="What this workspace holds, and how often its workflows ran this week."
        actions={
          <>
            <Button variant="secondary" href="/agents/new" icon={<Plus strokeWidth={1.5} />}>
              Create agent
            </Button>
            <Button href="/projects/new" icon={<Plus strokeWidth={1.5} />}>
              New project
            </Button>
          </>
        }
      />

      {failed && (
        <ErrorState
          title="The dashboard couldn’t load"
          className="mb-4"
          action={
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Try again
            </Button>
          }
        />
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Projects"
          value={stats?.total_projects ?? null}
          delta={projectsThisWeek ? `+${projectsThisWeek} this week` : undefined}
          caption="Workspaces with their own files and chat history."
          icon={<FolderOpen strokeWidth={1.5} />}
          loading={loading}
        />
        <StatCard
          label="Agents"
          value={stats?.total_agents ?? null}
          delta={stats ? `${stats.default_agents} built in` : undefined}
          caption="Reusable set-ups: a model, instructions and tools."
          icon={<Bot strokeWidth={1.5} />}
          loading={loading}
        />
        <StatCard
          label="Tools"
          value={stats?.total_tools ?? null}
          delta={stats ? `in ${stats.total_categories} categories` : undefined}
          caption="Capabilities your agents can be allowed to use."
          icon={<Wrench strokeWidth={1.5} />}
          loading={loading}
        />
        <StatCard
          label="Categories"
          value={stats?.total_categories ?? null}
          delta={toolsPerCategory ? `about ${toolsPerCategory} tools each` : undefined}
          caption="How the tool library is organized."
          icon={<LayoutList strokeWidth={1.5} />}
          loading={loading}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card title="Workflow runs" description="Runs started in the last seven days.">
          <WorkflowActivityChart data={activity} loading={loading} />
        </Card>

        <Card
          title="Agents"
          description="Open a chat with any agent."
          actions={
            <Button variant="ghost" size="sm" href="/agents">
              View all
            </Button>
          }
          bodyClassName="!pt-2 !pb-2"
        >
          {loading ? (
            <ul className="flex flex-col" aria-label="Loading agents">
              {[0, 1, 2, 3].map((i) => (
                <li key={i} className="flex h-16 items-center gap-3 border-b border-rule last:border-b-0">
                  <Skeleton width={32} height={32} radius={8} />
                  <span className="flex flex-1 flex-col gap-2">
                    <Skeleton width="40%" height={12} />
                    <Skeleton width="75%" height={10} />
                  </span>
                </li>
              ))}
            </ul>
          ) : agents.length === 0 ? (
            <EmptyState
              className="my-2"
              action={
                <Button href="/agents/new" icon={<Plus strokeWidth={1.5} />}>
                  Create agent
                </Button>
              }
            >
              An agent is a model with instructions and the tools it may use.
            </EmptyState>
          ) : (
            <ul className="flex flex-col">
              {agents.map((agent) => (
                <li
                  key={agent.name}
                  className="flex min-h-16 items-center gap-3 border-b border-rule py-3 last:border-b-0"
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--step-agent)] text-ink-2"
                    aria-hidden="true"
                  >
                    <Bot className="h-4 w-4" strokeWidth={1.5} />
                  </span>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/agents/${agent.name}`}
                      className="block truncate text-[14px] font-medium leading-5 text-ink hover:underline hover:underline-offset-[3px]"
                    >
                      {agent.name}
                    </Link>
                    <p className="truncate text-[13px] leading-[18px] text-mute">
                      {describeAgent(agent)}
                    </p>
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    href={`/agents/${agent.name}/chat`}
                    icon={<MessageSquare strokeWidth={1.5} />}
                    aria-label={`Chat with ${agent.name}`}
                  >
                    Chat
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </PageBody>
  );
}
