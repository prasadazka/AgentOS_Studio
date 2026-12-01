"use client";

import { useCallback, useRef, useMemo, useEffect, useState } from "react";
import {
  ReactFlow,
  MiniMap,
  Panel,
  useReactFlow,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  addEdge,
  type Connection,
  type Node,
  type Edge,
  type NodeTypes,
  type OnNodesChange,
  type OnEdgesChange,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { Plus, Minus, Maximize, Trash2 } from "lucide-react";
import { ADD_NODE_EVENT, MAX_NODES } from "./NodePalette";
import StartNode from "./nodes/StartNode";
import EndNode from "./nodes/EndNode";
import AgentNode from "./nodes/AgentNode";
import ToolNode from "./nodes/ToolNode";
import ConditionNode from "./nodes/ConditionNode";
import ApprovalNode from "./nodes/ApprovalNode";
import type { WorkflowNodeType, WorkflowNodeData, RunNodeState } from "@/types";

const NODE_DEFAULTS: Record<WorkflowNodeType, Partial<WorkflowNodeData>> = {
  start: { type: "start", label: "Start" },
  end: { type: "end", label: "End" },
  agent: { type: "agent", label: "Agent", agentName: "" },
  tool: { type: "tool", label: "Tool", toolName: "" },
  condition: { type: "condition", label: "Condition", expression: "has_error" },
  approval: { type: "approval", label: "Approval", approvalPrompt: "Approval required", approvalTimeout: 300 },
};


let idCounter = 0;
function newId() {
  return `node_${++idCounter}_${Date.now()}`;
}

interface WorkflowCanvasProps {
  initialNodes: Node[];
  initialEdges: Edge[];
  onGraphChange?: (nodes: Node[], edges: Edge[]) => void;
  onNodeSelect?: (node: Node | null) => void;
  nodeStatuses?: Record<string, RunNodeState>;
  readOnly?: boolean;
  onValidationError?: (message: string) => void;
}

/** How an edge looks during a run: green once passed, amber dashed into a waiting step. */
function edgeStyle(
  source?: RunNodeState,
  target?: RunNodeState
): { stroke: string; strokeWidth: number; strokeDasharray?: string } {
  const targetStatus = target?.status as string | undefined;
  if (targetStatus === "paused") return { stroke: "var(--wait-line)", strokeWidth: 1.5, strokeDasharray: "5 4" };
  if (source?.status === "completed" && targetStatus && targetStatus !== "pending")
    return { stroke: "var(--ok-line)", strokeWidth: 2 };
  return { stroke: "rgba(14,15,18,0.32)", strokeWidth: 1.5 };
}

export default function WorkflowCanvas({
  initialNodes,
  initialEdges,
  onGraphChange,
  onNodeSelect,
  nodeStatuses,
  readOnly = false,
  onValidationError,
}: WorkflowCanvasProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Right-click context menu for edges
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; edgeId: string } | null>(null);
  const { screenToFlowPosition } = useReactFlow();

  // Sync nodes/edges when parent pushes updates (e.g. from config panel)
  useEffect(() => {
    setNodes(initialNodes);
  }, [initialNodes, setNodes]);
  useEffect(() => {
    setEdges(initialEdges);
  }, [initialEdges, setEdges]);

  // Keep refs in sync for parent callbacks
  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);
  useEffect(() => { nodesRef.current = nodes; }, [nodes]);
  useEffect(() => { edgesRef.current = edges; }, [edges]);

  // Notify parent after any change
  const notifyChange = useCallback(() => {
    setTimeout(() => {
      onGraphChange?.(nodesRef.current, edgesRef.current);
    }, 0);
  }, [onGraphChange]);

  const nodeTypes: NodeTypes = useMemo(
    () => ({
      start: StartNode,
      end: EndNode,
      agent: AgentNode,
      tool: ToolNode,
      condition: ConditionNode,
      approval: ApprovalNode,
    }),
    []
  );

  // Inject execution status into node data so each node can render its own indicator
  const styledNodes = useMemo(() => {
    if (!nodeStatuses) return nodes;
    return nodes.map((n) => {
      const status = nodeStatuses[n.id];
      if (!status) return { ...n, data: { ...n.data, _runStatus: undefined } };
      return { ...n, data: { ...n.data, _runStatus: status.status } };
    });
  }, [nodes, nodeStatuses]);

  const styledEdges = useMemo(
    () =>
      edges.map((e) => ({
        ...e,
        animated: false,
        style: edgeStyle(nodeStatuses?.[e.source], nodeStatuses?.[e.target]),
      })),
    [edges, nodeStatuses]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (readOnly) return;
      setEdges((eds) => addEdge(
        { ...connection, animated: true, style: { stroke: "#94a3b8", strokeWidth: 2 } },
        eds
      ));
      notifyChange();
    },
    [setEdges, notifyChange, readOnly]
  );

  const handleNodesChange: OnNodesChange = useCallback(
    (changes) => {
      if (readOnly) return;
      onNodesChange(changes);
      notifyChange();
    },
    [onNodesChange, notifyChange, readOnly]
  );

  const handleEdgesChange: OnEdgesChange = useCallback(
    (changes) => {
      if (readOnly) return;
      onEdgesChange(changes);
      notifyChange();
    },
    [onEdgesChange, notifyChange, readOnly]
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const addNodeAt = useCallback(
    (nodeType: WorkflowNodeType, position: { x: number; y: number }) => {
      // Validation: enforce 1 Start, 1 End, max nodes
      if (nodeType === "start" && nodes.some((n) => n.data?.type === "start")) {
        onValidationError?.("Only one Start node allowed per workflow");
        return;
      }
      if (nodeType === "end" && nodes.some((n) => n.data?.type === "end")) {
        onValidationError?.("Only one End node allowed per workflow");
        return;
      }
      if (nodes.length >= MAX_NODES) {
        onValidationError?.(`Maximum ${MAX_NODES} nodes reached`);
        return;
      }

      const newNode: Node = {
        id: newId(),
        type: nodeType,
        position,
        data: { ...NODE_DEFAULTS[nodeType] } as WorkflowNodeData,
      };

      setNodes((nds) => [...nds, newNode]);
      notifyChange();
    },
    [setNodes, notifyChange, nodes, onValidationError]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      if (readOnly) return;
      e.preventDefault();

      const nodeType = e.dataTransfer.getData("application/workflow-node") as WorkflowNodeType;
      if (!nodeType) return;

      const wrapper = reactFlowWrapper.current;
      if (!wrapper) return;

      const bounds = wrapper.getBoundingClientRect();
      addNodeAt(nodeType, {
        x: e.clientX - bounds.left - 80,
        y: e.clientY - bounds.top - 20,
      });
    },
    [readOnly, addNodeAt]
  );

  // The palette's click / Enter: add the step at the centre of the visible canvas.
  useEffect(() => {
    function onAdd(ev: Event) {
      if (readOnly) return;
      const nodeType = (ev as CustomEvent<WorkflowNodeType>).detail;
      const wrapper = reactFlowWrapper.current;
      if (!nodeType || !wrapper) return;
      const b = wrapper.getBoundingClientRect();
      const centre = screenToFlowPosition({ x: b.left + b.width / 2, y: b.top + b.height / 2 });
      addNodeAt(nodeType, { x: centre.x - 116, y: centre.y - 32 });
    }
    window.addEventListener(ADD_NODE_EVENT, onAdd);
    return () => window.removeEventListener(ADD_NODE_EVENT, onAdd);
  }, [readOnly, addNodeAt, screenToFlowPosition]);

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      onNodeSelect?.(node);
    },
    [onNodeSelect]
  );

  const onPaneClick = useCallback(() => {
    onNodeSelect?.(null);
    setContextMenu(null);
  }, [onNodeSelect]);

  // Right-click on edge to show delete menu
  const onEdgeContextMenu = useCallback(
    (event: React.MouseEvent, edge: Edge) => {
      if (readOnly) return;
      event.preventDefault();
      setContextMenu({ x: event.clientX, y: event.clientY, edgeId: edge.id });
    },
    [readOnly]
  );

  // Delete edge from context menu
  const handleDeleteEdge = useCallback(() => {
    if (!contextMenu) return;
    setEdges((eds) => eds.filter((e) => e.id !== contextMenu.edgeId));
    setContextMenu(null);
    notifyChange();
  }, [contextMenu, setEdges, notifyChange]);

  // Close context menu on click outside
  useEffect(() => {
    if (!contextMenu) return;
    const close = () => setContextMenu(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [contextMenu]);

  return (
    <div ref={reactFlowWrapper} className="flex-1 h-full relative">
      <ReactFlow
        nodes={styledNodes}
        edges={styledEdges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onEdgeContextMenu={onEdgeContextMenu}
        nodeTypes={nodeTypes}
        fitView
        deleteKeyCode={readOnly ? null : "Backspace"}
        defaultEdgeOptions={{ style: { stroke: "rgba(14,15,18,0.32)", strokeWidth: 1.5 } }}
        proOptions={{ hideAttribution: true }}
        nodesDraggable={!readOnly}
        nodesConnectable={!readOnly}
        elementsSelectable
        snapToGrid
        snapGrid={[20, 20]}
      >
        {/* Step count */}
        <Panel position="top-left">
          <span
            className={`flex h-7 items-center whitespace-nowrap rounded-md border border-rule bg-surface px-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] tabular ${
              nodes.length >= MAX_NODES ? "text-[var(--no-ink)]" : "text-ink-2"
            }`}
          >
            {nodes.length} of {MAX_NODES} steps
          </span>
        </Panel>

        <Panel position="bottom-left">
          <ZoomBar />
        </Panel>

        <MiniMap
          pannable
          zoomable
          nodeColor={(n) => {
            const colors: Record<string, string> = {
              start: "#ECE7DA", end: "#ECE7DA", agent: "#E6E3F4",
              tool: "#E3EEE6", condition: "#ECEAE4", approval: "#FBE7CC",
            };
            return colors[n.type || ""] || "#ECEAE4";
          }}
          nodeStrokeColor="rgba(14,15,18,0.35)"
          nodeStrokeWidth={2}
          maskColor="rgba(247,244,232,0.7)"
          className="!rounded-xl !border !border-rule !bg-surface"
        />

        <Background variant={BackgroundVariant.Dots} gap={18} size={1.2} color="rgba(14,15,18,0.16)" bgColor="var(--paper)" />
      </ReactFlow>

      {/* Edge right-click context menu */}
      {contextMenu && (
        <div
          role="menu"
          className="fixed z-50 min-w-[180px] rounded-xl border border-rule bg-surface p-1 shadow-elevated"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          <button
            type="button"
            role="menuitem"
            autoFocus
            onClick={handleDeleteEdge}
            className="flex min-h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-[14px] text-[var(--no-ink)] transition-colors hover:bg-sunken focus-visible:bg-sunken focus-visible:outline-none"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            Delete connection
          </button>
        </div>
      )}
    </div>
  );
}

const ZOOM_BTN =
  "flex h-8 w-8 items-center justify-center rounded-md text-ink-2 transition-colors duration-[120ms] hover:bg-sunken hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink";

/** Zoom out, the zoom level, zoom in, and fit. */
function ZoomBar() {
  const { zoomIn, zoomOut, fitView, getZoom } = useReactFlow();
  const [pct, setPct] = useState(100);

  // getZoom() is read after each action rather than subscribed to; the bar only
  // needs to reflect button presses and fit-view.
  function sync() {
    setTimeout(() => setPct(Math.round(getZoom() * 100)), 220);
  }

  return (
    <div className="flex items-center gap-0.5 rounded-lg border border-rule bg-surface p-1">
      <button
        type="button"
        onClick={() => { zoomOut(); sync(); }}
        aria-label="Zoom out"
        className={ZOOM_BTN}
      >
        <Minus className="h-4 w-4" strokeWidth={1.5} />
      </button>
      <span className="min-w-[44px] text-center font-mono text-[12px] text-ink-2 tabular" aria-live="polite">
        {pct}%
      </span>
      <button
        type="button"
        onClick={() => { zoomIn(); sync(); }}
        aria-label="Zoom in"
        className={ZOOM_BTN}
      >
        <Plus className="h-4 w-4" strokeWidth={1.5} />
      </button>
      <span aria-hidden="true" className="mx-1 h-5 w-px bg-rule" />
      <button
        type="button"
        onClick={() => { fitView({ padding: 0.2 }); sync(); }}
        aria-label="Fit to view"
        className={ZOOM_BTN}
      >
        <Maximize className="h-4 w-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}

export { NODE_DEFAULTS, newId };
