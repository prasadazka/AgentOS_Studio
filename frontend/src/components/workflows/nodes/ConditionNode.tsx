"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { GitBranch } from "lucide-react";
import type { WorkflowNodeData } from "@/types";
import NodeShell, { handleClass } from "./NodeShell";

export default function ConditionNode({ id, data, selected }: NodeProps & { data: WorkflowNodeData }) {
  return (
    <NodeShell
      tone="condition"
      icon={<GitBranch className="h-4 w-4" strokeWidth={2} />}
      title="Condition"
      nodeId={id}
      deleteLabel={data.label || "Condition"}
      status={data._runStatus as string | undefined}
      selected={selected}
      handles={
        <>
          <Handle type="target" position={Position.Left} className={handleClass("condition")} />
          <Handle
            type="source"
            position={Position.Right}
            id="true"
            style={{ top: "40%" }}
            className="!h-3 !w-3 !border-2 !border-white !bg-[#4BA85C]"
          />
          <Handle
            type="source"
            position={Position.Right}
            id="false"
            style={{ top: "70%" }}
            className="!h-3 !w-3 !border-2 !border-white !bg-[#E5484D]"
          />
          <div className="absolute right-[-32px] text-[10px] font-semibold text-[#4BA85C]" style={{ top: "33%" }}>
            True
          </div>
          <div className="absolute right-[-36px] text-[10px] font-semibold text-danger" style={{ top: "63%" }}>
            False
          </div>
        </>
      }
    >
      <span className="text-[13px] font-semibold text-gray-900">
        {data.label || "Condition"}
      </span>
      {data.expression && (
        <div className="mt-0.5 font-mono text-[11px] text-gray-500">{data.expression}</div>
      )}
    </NodeShell>
  );
}
