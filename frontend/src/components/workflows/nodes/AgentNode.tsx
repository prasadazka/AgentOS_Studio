"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { WorkflowNodeData } from "@/types";
import NodeShell, { handleClass } from "./NodeShell";

export default function AgentNode({ id, data, selected }: NodeProps & { data: WorkflowNodeData }) {
  return (
    <NodeShell
      type="agent"
      name={data.label || "Choose an agent"}
      detail={data.agentName || undefined}
      nodeId={id}
      deleteLabel={data.label || "Agent"}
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
