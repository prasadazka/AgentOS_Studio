"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bot, FolderOpen, LayoutList, MessageSquare, Plus, Workflow as WorkflowIcon, Wrench, X } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import WorkflowActivityChart, {
  type ActivityPoint,
} from "@/components/dashboard/WorkflowActivityChart";
import Button from "@/components/ui/Button";
import { Card, EmptyState, ErrorState, PageBody, PageHeader, Skeleton, StatusPill } from "@/components/ui/Display";
import { approvalOpen, dateTime } from "@/components/workflows/runSteps";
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
  // Runs paused for a person, from the runs this page already loads.
  const [waiting, setWaiting] = useState<{ runId: string; workflowId: string; workflow: string; started: string }[]>([]);
  // The getting-started guide, until it's dismissed on this browser.
  const [guideHidden, setGuideHidden] = useState(true);
  useEffect(() => {
    try {
      setGuideHidden(localStorage.getItem("sydiqa.guide-dismissed") === "1");
    } catch {
      setGuideHidden(false);
    }
  }, []);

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
        const names = new Map(workflowsData.workflows.map((w) => [w.id, w.name]));
        setWaiting(
          runLists
            .flat()
            .filter((r) => approvalOpen(r))
            .sort((a, b) => (b.started_at || "").localeCompare(a.started_at || ""))
            .map((r) => ({
              runId: r.id,
              workflowId: r.workflow_id,
              workflow: names.get(r.workflow_id) || "Workflow",
              started: r.started_at,
            }))
        );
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

      {!loading && !failed && !guideHidden && stats && stats.total_projects === 0 && stats.total_workflows === 0 && (
        <section aria-labelledby="guide-title" className="mb-4 rounded-xl border border-rule bg-surface p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="guide-title" className="text-[16px] font-medium leading-6 text-ink">Get started</h2>
              <p className="text-[14px] leading-5 text-mute">Three steps to a first run that stops for your approval.</p>
            </div>
            <button
              type="button"
              aria-label="Hide the getting-started guide"
              onClick={() => {
                setGuideHidden(true);
                try {
                  localStorage.setItem("sydiqa.guide-dismissed", "1");
                } catch {
                  // storage blocked: hidden until the next visit
                }
              }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-2 hover:bg-sunken hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
          <ol className="mt-4 grid gap-3 md:grid-cols-3">
            {[
              { n: "01", title: "Add your files", body: "Create a project and upload the records you work with.", href: "/projects/new", cta: "New project" },
              { n: "02", title: "Lay out a workflow", body: "Start from a template, or place agents and an approval step on the canvas.", href: "/workflows/new", cta: "New workflow" },
              { n: "03", title: "Run it and decide", body: "The run stops at the approval step and waits for you.", href: "/workflows", cta: "Workflows" },
            ].map((step) => (
              <li key={step.n} className="flex flex-col rounded-lg bg-paper-2 p-4">
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-mute">{step.n}</span>
                <span className="mt-2 text-[15px] font-medium text-ink">{step.title}</span>
                <span className="mt-1 text-[13px] leading-[18px] text-ink-2">{step.body}</span>
                <Button variant="ghost" size="sm" href={step.href} icon={<ArrowRight strokeWidth={1.5} />} className="-ml-3 mt-3 self-start">
                  {step.cta}
                </Button>
              </li>
            ))}
          </ol>
        </section>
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
        <Card
          title="Waiting for approval"
          description="Runs paused at an approval step until a person decides."
          bodyClassName="!pt-2 !pb-2"
        >
          {loading ? (
            <div className="grid gap-2 py-2" aria-label="Loading">
              <Skeleton height={44} radius={8} />
              <Skeleton height={44} radius={8} />
            </div>
          ) : waiting.length === 0 ? (
            <p className="py-6 text-center text-[14px] text-ink-2">No runs are waiting for a person.</p>
          ) : (
            <ul className="flex flex-col">
              {waiting.slice(0, 6).map((w) => (
                <li key={w.runId} className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 border-b border-rule py-2.5 last:border-b-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--step-approval)] text-ink-2" aria-hidden="true">
                    <WorkflowIcon className="h-4 w-4" strokeWidth={1.5} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium leading-5 text-ink">{w.workflow}</span>
                    <span className="block font-mono text-[12px] leading-4 text-mute tabular">Started {dateTime(w.started)}</span>
                  </span>
                  <StatusPill status="waiting">Waiting</StatusPill>
                  <Button variant="secondary" size="sm" href={`/workflows/${w.workflowId}?run=${w.runId}`} aria-label={`Review the run of ${w.workflow}`}>
                    Review
                  </Button>
                </li>
              ))}
            </ul>
          )}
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

      <Card title="Workflow runs" description="Runs started in the last seven days." className="mt-4">
        <WorkflowActivityChart data={activity} loading={loading} />
      </Card>
    </PageBody>
  );
}
