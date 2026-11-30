"use client";

import { useState } from "react";
import { ArrowLeft, History, Pencil, Play, Save } from "lucide-react";
import Button from "@/components/ui/Button";

interface WorkflowToolbarProps {
  name: string;
  status: string;
  onNameChange: (name: string) => void;
  onSave: () => Promise<void>;
  onRun: () => void;
  isSaving: boolean;
  isRunning: boolean;
  autoSave: boolean;
  onAutoSaveToggle: () => void;
  saveToast: "saved" | "off" | null;
  /** Opens this workflow's past runs. */
  onShowRuns?: () => void;
}

/** The builder's top bar: back, the workflow's name and save state, then Save and Run. */
export default function WorkflowToolbar({
  name,
  onNameChange,
  onSave,
  onRun,
  isSaving,
  isRunning,
  autoSave,
  onAutoSaveToggle,
  saveToast,
  onShowRuns,
}: WorkflowToolbarProps) {
  const [editing, setEditing] = useState(false);

  // Save state as plain text, beside the name.
  const saveState = isSaving
    ? "Saving…"
    : saveToast === "saved"
      ? "Saved"
      : saveToast === "off"
        ? "Auto-save off"
        : autoSave
          ? "Auto-save on"
          : "Auto-save off";

  return (
    <header className="flex h-14 flex-shrink-0 items-center gap-3 border-b border-rule bg-surface px-3 sm:px-4">
      <Button
        variant="ghost"
        size="sm"
        href="/workflows"
        icon={<ArrowLeft strokeWidth={1.5} />}
        aria-label="Back to workflows"
        className="max-sm:!w-8 max-sm:!px-0 max-sm:[&>span]:hidden"
      >
        <span>Workflows</span>
      </Button>
      <span aria-hidden="true" className="h-5 w-px bg-rule-2" />

      <div className="flex min-w-0 flex-1 items-center gap-3">
        {editing ? (
          <input
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            onBlur={() => setEditing(false)}
            onKeyDown={(e) => e.key === "Enter" && setEditing(false)}
            autoFocus
            aria-label="Workflow name"
            className="h-8 w-full max-w-[360px] rounded-lg border border-rule-2 bg-surface px-2.5 text-[15px] font-medium text-ink outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            title="Rename workflow"
            className="group flex min-w-0 items-center gap-2 rounded-md px-1 py-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink"
          >
            <h1 className="truncate text-[15px] font-medium leading-5 text-ink">
              {name || "Untitled workflow"}
            </h1>
            <Pencil
              className="h-3.5 w-3.5 shrink-0 text-mute opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span className="sr-only">Rename</span>
          </button>
        )}
        <span
          className="hidden shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-mute md:inline"
          role="status"
          aria-live="polite"
        >
          {saveState}
        </span>
      </div>

      <label className="hidden shrink-0 cursor-pointer items-center gap-2 text-[13px] text-ink-2 lg:flex">
        <button
          type="button"
          role="switch"
          aria-checked={autoSave}
          aria-label="Auto-save"
          onClick={onAutoSaveToggle}
          className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-[120ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
            autoSave ? "bg-ink" : "bg-gray-300"
          }`}
        >
          <span
            className={`absolute left-0 top-0.5 h-4 w-4 rounded-full bg-surface shadow-[0_1px_2px_rgba(14,15,18,0.2)] transition-transform duration-200 ${
              autoSave ? "translate-x-[18px]" : "translate-x-0.5"
            }`}
          />
        </button>
        Auto-save
      </label>

      {onShowRuns && (
        <Button variant="ghost" size="sm" onClick={onShowRuns} icon={<History strokeWidth={1.5} />} aria-label="Runs">
          <span className="max-sm:hidden">Runs</span>
        </Button>
      )}
      <Button
        variant="secondary"
        size="sm"
        onClick={onSave}
        loading={isSaving}
        icon={<Save strokeWidth={1.5} />}
      >
        Save
      </Button>
      <Button size="sm" onClick={onRun} loading={isRunning} disabled={isRunning} icon={<Play strokeWidth={1.5} />}>
        Run
      </Button>
    </header>
  );
}
