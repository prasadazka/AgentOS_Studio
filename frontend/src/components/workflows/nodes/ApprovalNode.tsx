"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { WorkflowNodeData } from "@/types";
import NodeShell, { handleClass } from "./NodeShell";

export default function ApprovalNode({ id, data, selected }: NodeProps & { data: WorkflowNodeData }) {
  const autoApprove = !!data.autoApprove;

  return (
    <NodeShell
      type="approval"
      typeLabel={autoApprove ? "Approval · auto" : undefined}
      name={data.label || "Approval"}
      detail={autoApprove ? "Approves itself; no person is asked" : "Waits for a person"}
      nodeId={id}
      deleteLabel={data.label || "Approval"}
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
