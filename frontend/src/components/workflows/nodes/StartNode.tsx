"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Play } from "lucide-react";
import type { WorkflowNodeData } from "@/types";
import NodeShell, { handleClass } from "./NodeShell";

export default function StartNode({ id, data, selected }: NodeProps & { data: WorkflowNodeData }) {
  const fields = (data.inputFields as { label: string }[]) || [];
  const fieldCount = fields.length;

  return (
    <NodeShell
      tone="start"
      icon={<Play className="h-4 w-4" strokeWidth={2} />}
      title="Start"
      nodeId={id}
      deleteLabel="Start"
      status={data._runStatus as string | undefined}
      selected={selected}
      handles={
        <Handle type="source" position={Position.Right} className={handleClass("start")} />
      }
    >
      {fieldCount > 0 ? (
        <>
          <span className="text-[13px] font-semibold text-gray-900">
            {fieldCount} Field{fieldCount > 1 ? "s" : ""}
          </span>
          <div className="mt-0.5 line-clamp-2 max-w-[165px] text-[12px] leading-4 text-gray-500">
            {fields.slice(0, 4).map((f) => f.label).join(", ")}
            {fieldCount > 4 && `... +${fieldCount - 4} more`}
          </div>
        </>
      ) : (
        <span className="text-[12px] italic text-gray-400">
          Click to add input fields
        </span>
      )}
    </NodeShell>
  );
}
