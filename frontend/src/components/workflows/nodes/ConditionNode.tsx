"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { WorkflowNodeData } from "@/types";
import NodeShell, { handleClass } from "./NodeShell";

/** Branch labels sit beside their handles, in mono. */
const BRANCH = "pointer-events-none absolute font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-mute";

export default function ConditionNode({ id, data, selected }: NodeProps & { data: WorkflowNodeData }) {
  return (
    <NodeShell
      type="condition"
      name={data.label || "Condition"}
      detail={data.expression || undefined}
      nodeId={id}
      deleteLabel={data.label || "Condition"}
      status={data._runStatus as string | undefined}
      selected={selected}
      handles={
        <>
          <Handle type="target" position={Position.Left} className={handleClass()} />
          <Handle type="source" position={Position.Right} id="true" style={{ top: "35%" }} className={handleClass()} />
          <Handle type="source" position={Position.Right} id="false" style={{ top: "72%" }} className={handleClass()} />
          <span className={`${BRANCH} -right-11`} style={{ top: "calc(35% - 8px)" }}>
            True
          </span>
          <span className={`${BRANCH} -right-12`} style={{ top: "calc(72% - 8px)" }}>
            False
          </span>
        </>
      }
    />
  );
}
