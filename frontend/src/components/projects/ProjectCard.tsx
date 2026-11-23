"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare, Trash2, Bot, FileText } from "lucide-react";
import { api } from "@/lib/api";
import type { Project, Agent } from "@/types";

/**
 * Project card, traced from the Figma export: 420x211 with a 7px indigo spine,
 * 22px gutters, a 38px icon tile, pill chips for model and tool count, and a
 * divider above the footer row.
 */
export default function ProjectCard({
  project,
  onDelete,
}: {
  project: Project;
  onDelete?: (id: string) => void;
}) {
  const [agent, setAgent] = useState<Agent | null>(null);

  useEffect(() => {
    api<Agent>(`/api/agents/${project.agent_name}`)
      .then(setAgent)
      .catch(() => {});
  }, [project.agent_name]);

  return (
    <div className="relative flex h-[211px] flex-col overflow-hidden rounded-lg border border-[#EEF2F6] bg-white pl-[22px] pr-[22px] transition-shadow hover:shadow-card-hover">
      {/* Brand spine */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-[7px] bg-primary-600"
      />

      {/* Header */}
      <div className="flex items-start gap-3 pt-[15px]">
        <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded bg-primary-50 text-primary-600">
          <Bot className="h-5 w-5" strokeWidth={1.6} />
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[18px] font-semibold leading-6 text-gray-900">
            {project.name}
          </h3>
          <p className="truncate text-[13px] leading-5 text-gray-500">
            {project.agent_name}
          </p>
        </div>

        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(project.id)}
            title="Delete project"
            aria-label={`Delete ${project.name}`}
            className="-mr-1 shrink-0 rounded p-1 text-gray-500 transition-colors hover:bg-red-50 hover:text-danger"
          >
            <Trash2 className="h-5 w-5" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {/* Description */}
      <p className="mt-3 line-clamp-1 text-[16px] font-semibold leading-6 text-gray-900">
        {project.description || "No description"}
      </p>

      {/* Chips */}
      <div className="mt-2 flex items-center gap-3">
        {agent && <Chip>{agent.model}</Chip>}
        {agent && <Chip>{agent.tools.length} Tools</Chip>}
      </div>

      {/* Footer */}
      <div className="mt-auto border-t border-[#EEF2F6] pb-[17px] pt-3">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-[13px] text-gray-700">
            <FileText className="h-4 w-4 text-gray-500" strokeWidth={1.5} />
            {project.file_count ?? 0} files
          </span>
          <span className="flex items-center gap-1.5 text-[13px] text-gray-700">
            <MessageSquare className="h-4 w-4 text-gray-500" strokeWidth={1.5} />
            {project.session_count ?? 0} chats
          </span>

          <div className="ml-auto flex items-center gap-2.5">
            <Link
              href={`/projects/${project.id}`}
              className="flex h-10 items-center justify-center rounded-lg border border-[#EEF2F6] px-4 text-[14px] font-semibold text-gray-900 transition-colors hover:bg-gray-50"
            >
              Details
            </Link>
            <Link
              href={`/projects/${project.id}/chat`}
              className="flex h-10 items-center justify-center gap-1.5 rounded-lg bg-primary-600 px-4 text-[14px] font-semibold text-white transition-colors hover:bg-primary-700"
            >
              <MessageSquare className="h-4 w-4" strokeWidth={2} />
              Chat
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex h-5 items-center rounded-full bg-primary-50 px-2.5 text-[11px] leading-5 text-gray-500">
      {children}
    </span>
  );
}
