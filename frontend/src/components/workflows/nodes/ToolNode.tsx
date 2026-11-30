"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { WorkflowNodeData } from "@/types";
import NodeShell, { handleClass } from "./NodeShell";

export default function ToolNode({ id, data, selected }: NodeProps & { data: WorkflowNodeData }) {
  return (
    <NodeShell
      type="tool"
      name={data.label || "Choose a tool"}
      detail={data.toolName || undefined}
      nodeId={id}
      deleteLabel={data.label || "Tool"}
      status={data._runStatus as string | undefined}
      selected={selected}
      handles={
        <>
          <Handle type="target" position={Position.Left} className={handleClass()} />
          <Handle type="source" position={Position.Right} className={handleClass()} />
        </>
      }
    />
  );
}
