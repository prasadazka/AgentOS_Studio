"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Search, Bot } from "lucide-react";
import AgentCard from "@/components/agents/AgentCard";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { api } from "@/lib/api";
import type { Agent } from "@/types";

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  useEffect(() => {
    loadAgents();
  }, []);

  async function loadAgents() {
    try {
      const data = await api<{ agents: Agent[] }>("/api/agents");
      setAgents(data.agents);
    } catch (e) {
      console.error("Failed to load agents:", e);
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
    } catch (e) {
      alert(`Failed to delete: ${e}`);
    } finally {
      setDeleteTarget(null);
    }
  }

  const filtered = agents.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-full bg-white px-[30px] py-8">
      {/* Page header */}
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <h1 className="flex items-center gap-4 text-[40px] font-semibold leading-[50px] text-gray-900">
          <Bot className="h-10 w-10" strokeWidth={1.8} />
          Agents
        </h1>

        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search Agents"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 w-[220px] rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm text-gray-900 outline-none transition-colors placeholder:text-[#A5A6B5] focus:border-primary-600 focus:ring-4 focus:ring-primary-600/10"
            />
          </div>
          <Link
            href="/agents/new"
            className="flex h-12 items-center justify-center gap-2 rounded-lg bg-primary-600 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-primary-700"
          >
            <Plus className="h-5 w-5" strokeWidth={2.4} />
            Create Agent
          </Link>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-[369px] animate-pulse rounded-lg border border-[#EEF2F6] bg-white"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-12 text-center text-sm text-gray-500">
          {search ? "No agents match your search." : "No agents yet."}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {filtered.map((agent) => (
            <AgentCard
              // Names are not unique: a user config can shadow a default of
              // the same name, so scope the key by origin.
              key={`${agent.is_default ? "default" : "user"}:${agent.name}`}
              agent={agent}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Agent"
        message={`Are you sure you want to delete "${deleteTarget}"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}