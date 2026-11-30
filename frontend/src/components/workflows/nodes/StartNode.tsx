"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { WorkflowNodeData } from "@/types";
import NodeShell, { handleClass } from "./NodeShell";

export default function StartNode({ id, data, selected }: NodeProps & { data: WorkflowNodeData }) {
  const fields = (data.inputFields as { label: string }[]) || [];
  const fieldCount = fields.length;
  const names = fields.slice(0, 3).map((f) => f.label).join(", ");

  return (
    <NodeShell
      type="start"
      name={data.label && data.label !== "Start" ? data.label : "Start"}
      detail={
        fieldCount > 0
          ? `${fieldCount} input${fieldCount > 1 ? "s" : ""}: ${names}${fieldCount > 3 ? ", …" : ""}`
          : "Select to add inputs"
      }
      nodeId={id}
      deleteLabel="Start"
      status={data._runStatus as string | undefined}
      selected={selected}
      handles={<Handle type="source" position={Position.Right} className={handleClass()} />}
    />
  );
}
