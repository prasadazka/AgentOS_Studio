"use client";

import { Handle, Position } from "@xyflow/react";
import NodeShell, { handleClass } from "./NodeShell";

export default function EndNode({ id, data, selected }: { id: string; data?: Record<string, unknown>; selected?: boolean }) {
  return (
    <NodeShell
      type="end"
      name={(data?.label as string) && data?.label !== "End" ? (data?.label as string) : "End"}
      nodeId={id}
      deleteLabel="End"
      status={data?._runStatus as string | undefined}
      selected={selected}
      handles={<Handle type="target" position={Position.Left} className={handleClass()} />}
    />
  );
}
