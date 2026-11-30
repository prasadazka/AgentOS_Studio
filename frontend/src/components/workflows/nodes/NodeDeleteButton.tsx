"use client";

import { useState, useRef, useEffect } from "react";
import { useReactFlow } from "@xyflow/react";
import { X } from "lucide-react";
import Button from "@/components/ui/Button";

interface NodeDeleteButtonProps {
  nodeId: string;
  label?: string;
  /** Keep the control visible (e.g. while the node is selected). */
  visible?: boolean;
}

/** Remove a node, after a small confirmation. Shows on hover, on focus and when selected. */
export default function NodeDeleteButton({ nodeId, label, visible }: NodeDeleteButtonProps) {
  const { deleteElements } = useReactFlow();
  const [showConfirm, setShowConfirm] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on click outside
  useEffect(() => {
    if (!showConfirm) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setShowConfirm(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showConfirm]);

  return (
    <div ref={ref} className="nodrag absolute -left-2.5 -top-2.5 z-10">
      <button
        type="button"
        aria-label={`Delete ${label || "this step"}`}
        title="Delete step"
        onClick={(e) => {
          e.stopPropagation();
          setShowConfirm(true);
        }}
        className={`flex h-6 w-6 items-center justify-center rounded-md border border-rule-2 bg-surface text-ink-2 transition-opacity duration-[120ms] hover:text-[var(--no-ink)] focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink group-hover:opacity-100 group-focus-within:opacity-100 ${
          visible || showConfirm ? "opacity-100" : "opacity-0"
        }`}
      >
        <X className="h-3.5 w-3.5" strokeWidth={1.5} />
      </button>

      {showConfirm && (
        <div
          role="dialog"
          aria-label={`Delete ${label || "this step"}?`}
          className="absolute left-0 top-8 w-[208px] rounded-xl border border-rule bg-surface p-3 shadow-elevated"
          onKeyDown={(e) => {
            if (e.key === "Escape") setShowConfirm(false);
          }}
        >
          <p className="mb-3 text-[13px] leading-[18px] text-ink-2">
            Delete <span className="font-medium text-ink">{label || "this step"}</span>?
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              data-autofocus=""
              autoFocus
              onClick={(e) => {
                e.stopPropagation();
                setShowConfirm(false);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                deleteElements({ nodes: [{ id: nodeId }] });
                setShowConfirm(false);
              }}
            >
              Delete
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
