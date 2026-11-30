"use client";

import { Wrench } from "lucide-react";
import CategoryPill from "@/components/tools/CategoryPill";
import type { Tool } from "@/types";

/** A tool as a small card: its name, category and what it does. */
export default function ToolCard({ tool }: { tool: Tool }) {
  return (
    <div className="rounded-xl border border-rule bg-surface p-4">
      <div className="flex items-start gap-3">
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--step-tool)] text-ink-2"
          aria-hidden="true"
        >
          <Wrench className="h-4 w-4" strokeWidth={1.5} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <h3 className="truncate font-mono text-[13px] font-medium text-ink">{tool.name}</h3>
            <CategoryPill category={tool.category} />
          </div>
          <p className="line-clamp-2 text-[13px] leading-[18px] text-ink-2">{tool.description}</p>
        </div>
      </div>
    </div>
  );
}
