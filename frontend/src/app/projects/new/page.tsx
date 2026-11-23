"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, ChevronRight } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { api } from "@/lib/api";
import type { Agent } from "@/types";

export default function NewProjectPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [agentName, setAgentName] = useState("");
  const [agents, setAgents] = useState<Agent[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ agents: Agent[] }>("/api/agents").then((data) => {
      setAgents(data.agents);
      if (data.agents.length > 0 && !agentName) {
        setAgentName(data.agents[0].name);
      }
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function close() {
    router.push("/projects");
  }

  async function handleCreate() {
    if (!name.trim()) return setError("Project name is required.");
    if (!agentName) return setError("Please select an agent.");

    setError(null);
    setSaving(true);
    try {
      const project = await api<{ id: string }>("/api/projects", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          agent_name: agentName,
        }),
      });
      router.push(`/projects/${project.id}`);
    } catch (e) {
      setError(`Failed to create project: ${e}`);
      setSaving(false);
    }
  }

  return (
    <Modal
      title="Create New Project"
      onClose={close}
      footer={
        <>
          <button
            type="button"
            onClick={close}
            className="flex h-10 items-center justify-center rounded-lg border border-gray-200 bg-white px-4 text-[14px] font-semibold text-gray-900 transition-colors hover:bg-gray-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleCreate}
            disabled={saving || !name.trim() || !agentName}
            className="flex h-10 items-center justify-center gap-2 rounded-lg bg-primary-600 px-4 text-[14px] font-semibold text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" strokeWidth={2.4} />
            {saving ? "Creating..." : "Create Project"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {/* Name */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="project-name"
            className="text-[14px] font-semibold leading-4 text-black"
          >
            Project Name
          </label>
          <input
            id="project-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            placeholder="eg: sales analysis"
            className="h-9 w-full rounded-lg border border-gray-200 px-3 text-[13px] text-gray-900 outline-none transition-colors placeholder:text-[#A5A6B5] focus:border-primary-600 focus:ring-4 focus:ring-primary-600/10"
          />
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="project-description"
            className="text-[14px] font-semibold leading-4 text-black"
          >
            Description
          </label>
          <textarea
            id="project-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this project about?"
            rows={4}
            className="h-[108px] w-full resize-none rounded-lg border border-gray-200 p-3 text-[13px] leading-5 text-gray-900 outline-none transition-colors placeholder:text-[#A5A6B5] focus:border-primary-600 focus:ring-4 focus:ring-primary-600/10"
          />
        </div>

        {/* Agent */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="project-agent"
            className="text-[14px] font-semibold leading-4 text-black"
          >
            Agent
          </label>
          <div className="relative">
            <select
              id="project-agent"
              value={agentName}
              onChange={(e) => setAgentName(e.target.value)}
              className="h-9 w-full cursor-pointer appearance-none rounded-lg border border-gray-200 bg-white pl-3 pr-9 text-[13px] text-gray-900 outline-none transition-colors focus:border-primary-600 focus:ring-4 focus:ring-primary-600/10"
            >
              {agents.map((a) => (
                // Names are not unique: a user config can shadow a default.
                <option
                  key={`${a.is_default ? "default" : "user"}:${a.name}`}
                  value={a.name}
                >
                  {a.name} ({a.model})
                </option>
              ))}
            </select>
            <ChevronRight className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-700" />
          </div>
          <p className="text-[13px] leading-5 text-[#A5A6B5]">
            This agent will answer questions about your uploaded files.
          </p>
        </div>

        {error && (
          <p role="alert" className="text-[13px] font-medium text-danger">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}
