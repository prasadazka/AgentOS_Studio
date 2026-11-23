"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { ShieldCheck, ShieldOff } from "lucide-react";
import type { WorkflowNodeData } from "@/types";
import NodeShell, { handleClass } from "./NodeShell";

export default function ApprovalNode({ id, data, selected }: NodeProps & { data: WorkflowNodeData }) {
  const autoApprove = !!data.autoApprove;

  return (
    <NodeShell
      tone="approval"
      icon={
        autoApprove ? (
          <ShieldOff className="h-4 w-4" strokeWidth={2} />
        ) : (
          <ShieldCheck className="h-4 w-4" strokeWidth={2} />
        )
      }
      title={autoApprove ? "Approval · Auto" : "Approval"}
      nodeId={id}
      deleteLabel={data.label || "Approval"}
      status={data._runStatus as string | undefined}
      selected={selected}
      handles={
        <>
          <Handle type="target" position={Position.Left} className={handleClass("approval")} />
          <Handle type="source" position={Position.Right} className={handleClass("approval")} />
        </>
      }
    >
      <span className="text-[13px] font-semibold text-gray-900">
        {data.label || "Human Approval"}
      </span>
      {data.approvalPrompt && (
        <div className="mt-0.5 line-clamp-2 max-w-[160px] text-[12px] leading-4 text-gray-500">
          {data.approvalPrompt}
        </div>
      )}
    </NodeShell>
  );
}
