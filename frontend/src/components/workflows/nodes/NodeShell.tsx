"use client";

import NodeDeleteButton from "./NodeDeleteButton";
import NodeStatusIndicator from "./NodeStatusIndicator";

/**
 * Shared node frame, traced from the Figma export: a solid coloured header
 * carrying the icon and type name in white, over a white body.
 */

export type NodeTone = "start" | "agent" | "tool" | "condition" | "approval";

const TONE: Record<NodeTone, { header: string; ring: string; handle: string }> =
  {
    start: {
      header: "bg-[#8CDB99]",
      ring: "ring-[#8CDB99]",
      handle: "!bg-[#4BA85C]",
    },
    agent: {
      header: "bg-[#8089E8]",
      ring: "ring-[#8089E8]",
      handle: "!bg-[#5166ED]",
    },
    tool: {
      header: "bg-[#7FC9C1]",
      ring: "ring-[#7FC9C1]",
      handle: "!bg-[#3E9A90]",
    },
    condition: {
      header: "bg-[#F2CE6B]",
      ring: "ring-[#F2CE6B]",
      handle: "!bg-[#C79A1E]",
    },
    approval: {
      header: "bg-[#F5B265]",
      ring: "ring-[#F5B265]",
      handle: "!bg-[#D98A24]",
    },
  };

export function handleClass(tone: NodeTone): string {
  return `!h-3 !w-3 !border-2 !border-white ${TONE[tone].handle}`;
}

export default function NodeShell({
  tone,
  icon,
  title,
  nodeId,
  deleteLabel,
  status,
  selected,
  children,
  handles,
}: {
  tone: NodeTone;
  icon: React.ReactNode;
  title: string;
  nodeId: string;
  deleteLabel: string;
  status?: string;
  selected?: boolean;
  children?: React.ReactNode;
  handles?: React.ReactNode;
}) {
  const t = TONE[tone];

  return (
    <div
      className={`group relative min-w-[165px] overflow-visible rounded-xl bg-white shadow-card transition-shadow ${
        selected ? `ring-2 ${t.ring} shadow-card-hover` : ""
      }`}
    >
      <NodeStatusIndicator status={status} />
      <NodeDeleteButton nodeId={nodeId} label={deleteLabel} />
      {handles}

      <div
        className={`flex items-center gap-2 rounded-t-xl px-3 py-2 ${t.header}`}
      >
        <span className="text-white">{icon}</span>
        <span className="text-[14px] font-semibold text-white">{title}</span>
      </div>

      {children && (
        <div className="rounded-b-xl border-x border-b border-gray-100 px-3 py-2">
          {children}
        </div>
      )}
    </div>
  );
}
