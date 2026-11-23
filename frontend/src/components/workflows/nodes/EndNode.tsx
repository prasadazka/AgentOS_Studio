"use client";

import { Handle, Position } from "@xyflow/react";
import { Square } from "lucide-react";
import NodeDeleteButton from "./NodeDeleteButton";
import NodeStatusIndicator from "./NodeStatusIndicator";

export default function EndNode({ id, data, selected }: { id: string; data?: Record<string, unknown>; selected?: boolean }) {
  return (
    <div
      className={`group relative flex items-center gap-2 rounded-xl bg-[#F59494] px-4 py-2.5 shadow-card transition-shadow ${
        selected ? "shadow-card-hover ring-2 ring-[#F59494]" : ""
      }`}
    >
      <NodeStatusIndicator status={data?._runStatus as string | undefined} />
      <NodeDeleteButton nodeId={id} label="End" />
      <Handle type="target" position={Position.Left} className="!h-3 !w-3 !border-2 !border-white !bg-[#D95F5F]" />
      <Square className="h-4 w-4 text-white" strokeWidth={2} />
      <span className="text-[14px] font-semibold text-white">End</span>
    </div>
  );
}
