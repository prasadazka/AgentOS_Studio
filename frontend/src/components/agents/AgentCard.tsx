"use client";

import Link from "next/link";
import { Bot, MessageSquare, Trash2 } from "lucide-react";
import type { Agent } from "@/types";

/**
 * Agent card, traced from the Figma export: 351x369, 24/28 padding, a 52x53
 * indigo icon tile beside the last-updated date, then name, model, a three-line
 * prompt excerpt, tool chips, and the Details / Chat pair.
 */

/** MM/DD/YYYY, matching the mockup. */
function formatDate(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${mm}/${dd}/${d.getFullYear()}`;
}

/** Collapses the prompt's newlines so the excerpt reads as prose. */
function promptExcerpt(agent: Agent): string {
  const text = (agent.system_prompt ?? "").replace(/\s+/g, " ").trim();
  return text || "No system prompt configured.";
}

export default function AgentCard({
  agent,
  onDelete,
}: {
  agent: Agent;
  onDelete?: (name: string) => void;
}) {
  const date = formatDate(agent.updated_at);
  const visibleTools = agent.tools.slice(0, 3);
  const extraTools = agent.tools.length - visibleTools.length;

  return (
    <div className="flex h-[369px] flex-col gap-4 rounded-lg border border-[#EEF2F6] bg-white px-7 py-6 shadow-card transition-shadow hover:shadow-card-hover">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <span className="flex h-[53px] w-[52px] shrink-0 items-center justify-center rounded bg-primary-600 text-white">
          <Bot className="h-7 w-7" strokeWidth={1.6} />
        </span>

        <div className="flex items-center gap-1">
          {date && (
            <span className="text-[12px] font-semibold leading-6 text-gray-500">
              {date}
            </span>
          )}
          {/* Defaults are protected, so only custom agents can be removed. */}
          {!agent.is_default && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(agent.name)}
              title="Delete agent"
              aria-label={`Delete ${agent.name}`}
              className="rounded p-1 text-gray-400 transition-colors hover:bg-red-50 hover:text-danger"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.6} />
            </button>
          )}
        </div>
      </div>

      {/* Identity */}
      <div className="flex flex-col gap-1">
        <h3 className="truncate text-[24px] font-semibold leading-6 text-black">
          {agent.name}
        </h3>
        <p className="truncate text-[14px] font-semibold leading-6 text-gray-500">
          {agent.model}
        </p>
      </div>

      {/* Prompt excerpt */}
      <p className="line-clamp-3 h-[60px] text-[10px] font-normal leading-5 text-black">
        {promptExcerpt(agent)}
      </p>

      {/* Tools */}
      <div className="flex flex-wrap items-center gap-1">
        {visibleTools.map((tool) => (
          <span
            key={tool}
            className="flex h-5 items-center rounded-full bg-primary-50 px-2.5 text-[10px] leading-5 text-gray-700"
          >
            {tool}
          </span>
        ))}
        {extraTools > 0 && (
          <span className="flex h-5 items-center rounded-full bg-primary-50 px-2.5 text-[10px] leading-5 text-gray-500">
            +{extraTools} more
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="mt-auto flex items-center gap-2.5">
        <Link
          href={`/agents/${agent.name}`}
          className="flex h-10 w-[105px] shrink-0 items-center justify-center rounded-lg border border-[#EEF2F6] bg-primary-50 text-[14px] font-semibold text-gray-900 transition-colors hover:bg-primary-100"
        >
          Details
        </Link>
        <Link
          href={`/agents/${agent.name}/chat`}
          className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-primary-600 text-[14px] font-semibold text-white transition-colors hover:bg-primary-700"
        >
          <MessageSquare className="h-4 w-4" strokeWidth={2} />
          Chat
        </Link>
      </div>
    </div>
  );
}
