"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutGrid,
  Briefcase,
  Share2,
  Wrench,
  Table,
  Bot,
  Plus,
} from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import WorkflowActivityChart, {
  type ActivityPoint,
} from "@/components/dashboard/WorkflowActivityChart";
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
        if (!cancelled) setActivity(bucketRunsByDay([]));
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
    <div className="min-h-full bg-white px-8 py-8">
      {/* Page header */}
      <div className="mb-14 flex flex-wrap items-center justify-between gap-4">
        <h1 className="flex items-center gap-4 text-[40px] font-semibold leading-[50px] text-gray-900">
          <LayoutGrid className="h-8 w-8" strokeWidth={2} />
          Dashboard
        </h1>

        <div className="flex items-center gap-4">
          <Link
            href="/agents/new"
            className="flex h-12 items-center justify-center rounded-lg bg-primary-50 px-6 text-[15px] font-semibold text-gray-900 transition-colors hover:bg-primary-100"
          >
            Create Agent
          </Link>
          <Link
            href="/projects/new"
            className="flex h-12 items-center justify-center gap-2 rounded-lg bg-primary-600 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-primary-700"
          >
            <Plus className="h-5 w-5" strokeWidth={2.4} />
            New Project
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Projects"
          value={stats?.total_projects ?? null}
          delta={projectsThisWeek ? `+${projectsThisWeek} this week` : undefined}
          caption="Workspaces with their own files and chat history."
          icon={<Briefcase className="h-8 w-8" strokeWidth={1.8} />}
          loading={loading}
        />
        <StatCard
          label="Agents"
          value={stats?.total_agents ?? null}
          delta={stats ? `${stats.default_agents} default` : undefined}
          caption="Reusable configs — model, tools and system prompt."
          icon={<Share2 className="h-8 w-8" strokeWidth={1.8} />}
          loading={loading}
        />
        <StatCard
          label="Tools"
          value={stats?.total_tools ?? null}
          delta={stats ? `${stats.total_categories} categories` : undefined}
          caption="Registered capabilities your agents can call."
          icon={<Wrench className="h-8 w-8" strokeWidth={1.8} />}
          loading={loading}
        />
        <StatCard
          label="Categories"
          value={stats?.total_categories ?? null}
          delta={toolsPerCategory ? `${toolsPerCategory} avg tools` : undefined}
          caption="How the tool registry is organised."
          icon={<Table className="h-8 w-8" strokeWidth={1.8} />}
          loading={loading}
        />
      </div>

      {/* Activity + agents */}
      <div className="mt-6 grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,980fr)_minmax(0,844fr)]">
        <section className="rounded-xl border border-[#EEF2F6] bg-white px-6 py-5 shadow-card">
          <div className="mb-4">
            <h2 className="text-[18px] font-semibold leading-6 text-gray-900">
              Daily workflow activity
            </h2>
            <p className="mt-1 text-sm leading-5 text-gray-500">
              Workflow runs across the last seven days.
            </p>
          </div>
          <WorkflowActivityChart data={activity} loading={loading} />
        </section>

        <section className="rounded-xl border border-[#EEF2F6] bg-white px-6 py-5 shadow-card">
          <div className="mb-4">
            <h2 className="text-[18px] font-semibold leading-6 text-gray-900">
              Agents
            </h2>
            <p className="mt-1 text-sm leading-5 text-gray-500">
              Open a workspace chat with any assistant.
            </p>
          </div>

          {loading ? (
            <ul className="flex flex-col">
              {[0, 1, 2, 3].map((i) => (
                <li key={i} className="h-16 animate-pulse">
                  <div className="mt-3 h-10 rounded-lg bg-gray-100" />
                </li>
              ))}
            </ul>
          ) : agents.length === 0 ? (
            <p className="py-8 text-sm text-gray-500">
              No agents yet.{" "}
              <Link href="/agents/new" className="font-semibold text-primary-600">
                Create one
              </Link>
              .
            </p>
          ) : (
            <ul className="flex flex-col">
              {agents.map((agent) => (
                <li
                  key={agent.name}
                  className="flex h-16 items-center gap-4"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-600">
                    <Bot className="h-5 w-5" strokeWidth={1.8} />
                  </span>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/agents/${agent.name}`}
                      className="block truncate text-[15px] font-semibold leading-5 text-gray-900 hover:text-primary-600"
                    >
                      {agent.name}
                    </Link>
                    <p className="truncate text-[13px] leading-5 text-gray-500">
                      {describeAgent(agent)}
                    </p>
                  </div>

                  <Link
                    href={`/agents/${agent.name}/chat`}
                    className="flex h-8 shrink-0 items-center justify-center rounded-lg bg-primary-600 px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-primary-700"
                  >
                    Chat
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
