"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Bot } from "lucide-react";
import type { WorkflowNodeData } from "@/types";
import NodeShell, { handleClass } from "./NodeShell";

export default function AgentNode({ id, data, selected }: NodeProps & { data: WorkflowNodeData }) {
  return (
    <NodeShell
      tone="agent"
      icon={<Bot className="h-4 w-4" strokeWidth={2} />}
      title="Agent"
      nodeId={id}
      deleteLabel={data.label || "Agent"}
      status={data._runStatus as string | undefined}
      selected={selected}
      handles={
        <>
          <Handle type="target" position={Position.Left} className={handleClass("agent")} />
          <Handle type="source" position={Position.Right} className={handleClass("agent")} />
        </>
      }
    >
      <span className="text-[13px] font-semibold text-gray-900">
        {data.label || "Select Agent"}
      </span>
      {data.agentName && (
        <div className="mt-0.5 text-[12px] text-gray-500">{data.agentName}</div>
      )}
    </NodeShell>
  );
}
