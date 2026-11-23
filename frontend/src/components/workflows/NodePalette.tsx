"use client";

import { useState } from "react";
import {
  Play,
  Square,
  Bot,
  Wrench,
  GitBranch,
  ShieldCheck,
  Search,
} from "lucide-react";
import type { Node } from "@xyflow/react";
import type { WorkflowNodeType } from "@/types";

export const MAX_NODES = 25;

const NODE_TYPES: {
  type: WorkflowNodeType;
  label: string;
  icon: typeof Play;
  description: string;
}[] = [
  { type: "start", label: "Start", icon: Play, description: "Entry point" },
  { type: "agent", label: "Agent", icon: Bot, description: "Run an AI Agent" },
  { type: "tool", label: "Tool", icon: Wrench, description: "Execute a tool" },
  {
    type: "condition",
    label: "Condition",
    icon: GitBranch,
    description: "Branch logic",
  },
  {
    type: "approval",
    label: "Approval",
    icon: ShieldCheck,
    description: "Human approval",
  },
  { type: "end", label: "End", icon: Square, description: "Exit point" },
];

interface NodePaletteProps {
  nodes?: Node[];
}

export default function NodePalette({ nodes = [] }: NodePaletteProps) {
  const [search, setSearch] = useState("");
  const nodeCount = nodes.length;
  const atLimit = nodeCount >= MAX_NODES;
  const hasStart = nodes.some(
    (n) => n.data?.type === "start" || n.type === "start"
  );
  const hasEnd = nodes.some((n) => n.data?.type === "end" || n.type === "end");

  function isDisabled(type: WorkflowNodeType): boolean {
    if (atLimit) return true;
    if (type === "start" && hasStart) return true;
    if (type === "end" && hasEnd) return true;
    return false;
  }

  function disabledReason(type: WorkflowNodeType): string | null {
    if (atLimit) return `Limit reached (${MAX_NODES})`;
    if (type === "start" && hasStart) return "Already added";
    if (type === "end" && hasEnd) return "Already added";
    return null;
  }

  function onDragStart(e: React.DragEvent, nodeType: WorkflowNodeType) {
    if (isDisabled(nodeType)) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData("application/workflow-node", nodeType);
    e.dataTransfer.effectAllowed = "move";
  }

  const q = search.trim().toLowerCase();
  const visible = NODE_TYPES.filter(
    (n) =>
      !q ||
      n.label.toLowerCase().includes(q) ||
      n.description.toLowerCase().includes(q)
  );

  return (
    <div className="flex h-full w-[240px] flex-shrink-0 flex-col border-r border-gray-200 bg-white p-4">
      {/* Search */}
      <div className="relative shrink-0">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search connectors"
          className="h-10 w-full rounded-lg border border-gray-200 pl-9 pr-3 text-[13px] text-gray-900 outline-none transition-colors placeholder:text-[#A5A6B5] focus:border-primary-600 focus:ring-4 focus:ring-primary-600/10"
        />
      </div>

      {/* Connectors */}
      <div className="mt-4 min-h-0 flex-1 overflow-y-auto rounded-lg border border-gray-200">
        {visible.length === 0 ? (
          <p className="px-3 py-4 text-center text-xs text-gray-400">
            No connectors match.
          </p>
        ) : (
          visible.map((node) => {
            const disabled = isDisabled(node.type);
            const reason = disabledReason(node.type);

            return (
              <div
                key={node.type}
                draggable={!disabled}
                onDragStart={(e) => onDragStart(e, node.type)}
                title={reason || node.description}
                className={`flex items-center gap-2.5 border-b border-gray-100 px-3 py-2.5 transition-colors last:border-0 ${
                  disabled
                    ? "cursor-not-allowed opacity-40"
                    : "cursor-grab hover:bg-gray-50 active:cursor-grabbing"
                }`}
              >
                <node.icon
                  className="h-5 w-5 shrink-0 text-gray-700"
                  strokeWidth={1.6}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14px] font-semibold leading-5 text-gray-900">
                    {node.label}
                    {reason && (
                      <span className="ml-1 text-[10px] font-normal text-gray-500">
                        ({reason})
                      </span>
                    )}
                  </div>
                  <div className="truncate text-[12px] leading-4 text-gray-500">
                    {node.description}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* How to build */}
      <div className="mt-4 shrink-0 rounded-lg bg-primary-50 p-3">
        <p className="text-[12px] font-semibold text-gray-900">How to build:</p>
        <ol className="mt-1 list-inside list-decimal space-y-0.5 text-[11px] leading-4 text-gray-700">
          <li>Drag nodes onto canvas</li>
          <li>Connect handles (dots) between nodes</li>
          <li>Click a node to configure it</li>
          <li>Save, then Run</li>
        </ol>
        <p className="mt-2 text-[10px] text-gray-500">
          <kbd className="rounded bg-white px-1 py-0.5">Backspace</kbd> delete
          &middot; <kbd className="rounded bg-white px-1 py-0.5">Ctrl+S</kbd>{" "}
          save
        </p>
      </div>
    </div>
  );
}
