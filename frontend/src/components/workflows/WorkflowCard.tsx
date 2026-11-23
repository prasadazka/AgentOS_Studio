"use client";

import Link from "next/link";
import { Network, Trash2, ChevronRight, GitBranch, Share2 } from "lucide-react";
import type { Workflow as WorkflowType } from "@/types";

/**
 * Workflow card, traced from the Figma export: 597x294, 12px radius, shadow/md,
 * a 48px indigo tile beside a status pill, title, two-line description, a
 * nodes/edges meta row, then the date and the "View Workflow" pill.
 */

/** The pill is neutral per the design; only the dot carries the status colour. */
const STATUS_DOT: Record<string, string> = {
  draft: "bg-gray-400",
  ready: "bg-primary-600",
  running: "bg-warning",
  completed: "bg-success",
  error: "bg-danger",
};

function formatDate(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${mm}/${dd}/${d.getFullYear()}`;
}

function titleCase(status: string): string {
  return status ? status.charAt(0).toUpperCase() + status.slice(1) : "Draft";
}

export default function WorkflowCard({
  workflow,
  onDelete,
}: {
  workflow: WorkflowType;
  onDelete: (id: string) => void;
}) {
  const nodeCount = workflow.graph_json?.nodes?.length || 0;
  const edgeCount = workflow.graph_json?.edges?.length || 0;
  const dotClass = STATUS_DOT[workflow.status] || STATUS_DOT.draft;

  return (
    <div className="group flex h-[294px] flex-col rounded-xl border border-[#EEF2F6] bg-white px-5 pb-[23px] pt-5 shadow-[0_2px_4px_-2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.06)] transition-shadow hover:shadow-elevated">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary-600 text-white">
          <Network className="h-6 w-6" strokeWidth={1.8} />
        </span>

        <div className="flex items-center gap-1">
          <span className="flex h-[22px] items-center gap-1 rounded-full bg-primary-50 px-2.5">
            <span className={`h-2 w-2 shrink-0 rounded-full ${dotClass}`} />
            <span className="text-[12px] font-semibold leading-none text-gray-700">
              {titleCase(workflow.status)}
            </span>
          </span>

          {/* Not in the mockup, but deleting has to stay reachable. */}
          <button
            type="button"
            onClick={() => onDelete(workflow.id)}
            title="Delete workflow"
            aria-label={`Delete ${workflow.name}`}
            className="rounded p-1 text-gray-400 opacity-0 transition-all hover:bg-red-50 hover:text-danger focus:opacity-100 group-hover:opacity-100"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      {/* Title + description */}
      <Link
        href={`/workflows/${workflow.id}`}
        className="mt-5 truncate text-[24px] font-bold leading-[30px] text-gray-900 hover:text-primary-600"
      >
        {workflow.name}
      </Link>
      <p className="mt-2 line-clamp-2 h-12 text-[14px] font-normal leading-6 text-gray-700">
        {workflow.description || "No description."}
      </p>

      {/* Meta */}
      <div className="mt-3 flex items-center gap-4 text-[12px] font-semibold leading-6 text-gray-700">
        <span className="flex items-center gap-1.5">
          <GitBranch className="h-4 w-4 text-gray-500" strokeWidth={1.6} />
          Nodes: {nodeCount}
        </span>
        <span aria-hidden="true" className="h-[15px] w-px rounded bg-gray-200" />
        <span className="flex items-center gap-1.5">
          <Share2 className="h-4 w-4 text-gray-500" strokeWidth={1.6} />
          Edges: {edgeCount}
        </span>
      </div>

      {/* Footer */}
      <div className="mt-auto flex items-center justify-between border-t border-[#EEF2F6] pt-4">
        <span className="text-[14px] font-semibold leading-6 text-gray-700">
          {formatDate(workflow.updated_at)}
        </span>

        <Link
          href={`/workflows/${workflow.id}`}
          className="flex h-8 items-center gap-2 rounded-full bg-primary-600 pl-1.5 pr-4 text-[13px] font-semibold text-white transition-colors hover:bg-primary-700"
        >
          <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-white">
            <ChevronRight className="h-3.5 w-3.5 text-primary-600" strokeWidth={3} />
          </span>
          View Workflow
        </Link>
      </div>
    </div>
  );
}
