"use client";

import { useState } from "react";
import type { Node } from "@xyflow/react";
import { STEP_ICON } from "@/components/run/WorkflowNode";
import { SearchInput } from "@/components/ui/Field";
import Menu from "@/components/ui/Menu";
import { Plus } from "lucide-react";
import type { WorkflowNodeType } from "@/types";

export const MAX_NODES = 25;

/** Ask the canvas to add a step at the centre of the view (from the palette, by click or Enter). */
export const ADD_NODE_EVENT = "sydiqa:add-node";

const NODE_TYPES: { type: WorkflowNodeType; label: string; description: string }[] = [
  { type: "start", label: "Start", description: "Where a run begins, and the inputs it asks for" },
  { type: "agent", label: "Agent", description: "An AI agent does the work, with the tools you allow" },
  { type: "tool", label: "Tool", description: "Runs one tool with fixed settings" },
  { type: "condition", label: "Condition", description: "Sends the run one way or the other" },
  { type: "approval", label: "Approval", description: "Pauses the run until a person decides" },
  { type: "end", label: "End", description: "Where the run finishes" },
];

const TILE: Record<WorkflowNodeType, string> = {
  start: "bg-[var(--step-start)]",
  agent: "bg-[var(--step-agent)]",
  tool: "bg-[var(--step-tool)]",
  condition: "bg-[var(--step-condition)]",
  approval: "bg-[var(--step-approval)]",
  end: "bg-[var(--step-end)]",
};

interface NodePaletteProps {
  nodes?: Node[];
}

/** The kinds of step. Drag one onto the canvas, or select it to add it in the middle. */
export default function NodePalette({ nodes = [] }: NodePaletteProps) {
  const [search, setSearch] = useState("");
  const nodeCount = nodes.length;
  const atLimit = nodeCount >= MAX_NODES;
  const hasStart = nodes.some((n) => n.data?.type === "start" || n.type === "start");
  const hasEnd = nodes.some((n) => n.data?.type === "end" || n.type === "end");

  function isDisabled(type: WorkflowNodeType): boolean {
    if (atLimit) return true;
    if (type === "start" && hasStart) return true;
    if (type === "end" && hasEnd) return true;
    return false;
  }

  function disabledReason(type: WorkflowNodeType): string | null {
    if (atLimit) return `The limit is ${MAX_NODES} steps`;
    if (type === "start" && hasStart) return "Already on the canvas";
    if (type === "end" && hasEnd) return "Already on the canvas";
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

  function add(nodeType: WorkflowNodeType) {
    if (isDisabled(nodeType)) return;
    window.dispatchEvent(new CustomEvent(ADD_NODE_EVENT, { detail: nodeType }));
  }

  const q = search.trim().toLowerCase();
  const visible = NODE_TYPES.filter(
    (n) => !q || n.label.toLowerCase().includes(q) || n.description.toLowerCase().includes(q)
  );

  return (
    <>
    {/* Phones: an "Add step" menu over the canvas */}
    <div className="absolute right-3 top-3 z-10 md:hidden">
      <Menu
        triggerClassName="flex h-9 items-center gap-1.5 rounded-lg bg-ink px-3 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        trigger={
          <>
            <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            Add step
          </>
        }
        items={NODE_TYPES.map((n) => {
          const Icon = STEP_ICON[n.type];
          return {
            label: n.label,
            icon: <Icon strokeWidth={1.5} aria-hidden="true" />,
            disabled: isDisabled(n.type),
            onSelect: () => add(n.type),
          };
        })}
      />
    </div>
    <aside
      aria-label="Steps"
      className="hidden h-full w-[248px] flex-shrink-0 flex-col border-r border-rule bg-surface md:flex"
    >
      <div className="shrink-0 border-b border-rule p-3">
        <SearchInput
          label="Search steps"
          placeholder="Search steps"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        <p className="px-2 pb-2 pt-1 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-mute">
          Steps
        </p>
        {visible.length === 0 ? (
          <p className="px-2 py-4 text-[13px] text-ink-2">No steps match “{search}”.</p>
        ) : (
          <ul className="grid gap-0.5">
            {visible.map((node) => {
              const disabled = isDisabled(node.type);
              const reason = disabledReason(node.type);
              const Icon = STEP_ICON[node.type];
              return (
                <li key={node.type}>
                  <button
                    type="button"
                    draggable={!disabled}
                    onDragStart={(e) => onDragStart(e, node.type)}
                    onClick={() => add(node.type)}
                    disabled={disabled}
                    title={reason || `Drag onto the canvas, or select to add`}
                    className={`flex w-full items-start gap-2.5 rounded-lg px-2 py-2 text-left transition-colors duration-[120ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink ${
                      disabled
                        ? "cursor-not-allowed opacity-45"
                        : "cursor-grab hover:bg-sunken active:cursor-grabbing"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-ink-2 ${TILE[node.type]}`}
                      aria-hidden="true"
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14px] font-medium leading-5 text-ink">
                        <span className="sr-only">Add </span>
                        {node.label}
                      </span>
                      <span className="block text-[12px] leading-4 text-mute">{reason || node.description}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="shrink-0 border-t border-rule p-3 text-[12px] leading-[18px] text-ink-2">
        <p>Drag a step onto the canvas, or select it to add it in the middle. Join steps by dragging between their dots.</p>
        <p className="mt-2 font-mono text-[11px] text-mute">
          <kbd className="rounded bg-sunken px-1 py-0.5">Backspace</kbd> deletes ·{" "}
          <kbd className="rounded bg-sunken px-1 py-0.5">Ctrl+S</kbd> saves
        </p>
      </div>
    </aside>
    </>
  );
}
