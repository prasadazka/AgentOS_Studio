"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FolderOpen, MessageSquare, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Tooltip from "@/components/ui/Tooltip";
import { api } from "@/lib/api";
import type { Project, Agent } from "@/types";

/** A project: its name and agent, what it's for, its model and tools, and its files and chats. */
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
    <article className="flex min-h-[208px] flex-col rounded-xl border border-rule bg-surface p-5 transition-colors duration-[120ms] hover:border-rule-2">
      <div className="flex items-start gap-3">
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sunken text-ink-2"
          aria-hidden="true"
        >
          <FolderOpen className="h-4 w-4" strokeWidth={1.5} />
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-medium leading-5 text-ink">
            <Link href={`/projects/${project.id}`} className="hover:underline hover:underline-offset-[3px] focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
              {project.name}
            </Link>
          </h3>
          <p className="truncate font-mono text-[12px] leading-4 text-mute">{project.agent_name}</p>
        </div>

        {onDelete && (
          <Tooltip content="Delete project">
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              aria-label={`Delete ${project.name}`}
              icon={<Trash2 strokeWidth={1.5} />}
              onClick={() => onDelete(project.id)}
            />
          </Tooltip>
        )}
      </div>

      <p className="mt-3 line-clamp-2 text-[13px] leading-[18px] text-ink-2">
        {project.description || "No description."}
      </p>

      {agent && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex h-5 items-center rounded-md bg-sunken px-1.5 font-mono text-[11.5px] text-ink-2">
            {agent.model}
          </span>
          <span className="inline-flex h-5 items-center rounded-md px-1.5 font-mono text-[11.5px] text-ink-2 shadow-[inset_0_0_0_1px_var(--rule-2)] tabular">
            {agent.tools.length} tools
          </span>
        </div>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-rule pt-4">
        <span className="font-mono text-[12px] leading-4 text-mute tabular">
          {project.file_count ?? 0} files · {project.session_count ?? 0} chats
        </span>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="secondary" size="sm" href={`/projects/${project.id}`}>
            Open
          </Button>
          <Button
            size="sm"
            href={`/projects/${project.id}/chat`}
            icon={<MessageSquare strokeWidth={1.5} />}
            aria-label={`Chat in ${project.name}`}
          >
            Chat
          </Button>
        </div>
      </div>
    </article>
  );
}
