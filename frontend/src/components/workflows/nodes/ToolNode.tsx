"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Wrench } from "lucide-react";
import type { WorkflowNodeData } from "@/types";
import NodeShell, { handleClass } from "./NodeShell";

export default function ToolNode({ id, data, selected }: NodeProps & { data: WorkflowNodeData }) {
  return (
    <NodeShell
      tone="tool"
      icon={<Wrench className="h-4 w-4" strokeWidth={2} />}
      title="Tool"
      nodeId={id}
      deleteLabel={data.label || "Tool"}
      status={data._runStatus as string | undefined}
      selected={selected}
      handles={
        <>
          <Handle type="target" position={Position.Left} className={handleClass("tool")} />
          <Handle type="source" position={Position.Right} className={handleClass("tool")} />
        </>
      }
    >
      <span className="text-[13px] font-semibold text-gray-900">
        {data.label || "Select Tool"}
      </span>
      {data.toolName && (
        <div className="mt-0.5 text-[12px] text-gray-500">{data.toolName}</div>
      )}
    </NodeShell>
  );
}
