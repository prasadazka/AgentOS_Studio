"use client";

import { useState } from "react";
import {
  Save,
  Play,
  Loader2,
  ChevronLeft,
  Pencil,
  CheckCircle2,
  CloudOff,
} from "lucide-react";
import Link from "next/link";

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
}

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
}: WorkflowToolbarProps) {
  const [editing, setEditing] = useState(false);

  return (
    <div className="relative flex h-[58px] flex-shrink-0 items-center justify-between border-b border-gray-200 bg-white px-5">
      <Link
        href="/workflows"
        className="flex items-center gap-2 text-[16px] font-semibold text-gray-900 transition-colors hover:text-primary-600"
      >
        <ChevronLeft className="h-5 w-5" strokeWidth={2} />
        Back to Workflow
      </Link>

      {/* Breadcrumb title — centred */}
      <div className="absolute left-1/2 flex -translate-x-1/2 items-center gap-2">
        {editing ? (
          <input
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            onBlur={() => setEditing(false)}
            onKeyDown={(e) => e.key === "Enter" && setEditing(false)}
            autoFocus
            aria-label="Workflow name"
            className="w-72 rounded-md border border-primary-300 px-2 py-1 text-[16px] font-semibold text-gray-900 outline-none focus:ring-4 focus:ring-primary-600/10"
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            title="Rename workflow"
            className="flex items-center gap-2 text-[16px] text-gray-900 transition-colors hover:text-primary-600"
          >
            <span className="text-gray-500">Workflows /</span>
            <span className="font-semibold">{name || "Untitled Workflow"}</span>
            <Pencil className="h-3.5 w-3.5 text-gray-400" />
          </button>
        )}
      </div>

      {/* Save toast */}
      {saveToast && (
        <div
          className={`animate-fade-in-down absolute left-1/2 top-[52px] flex -translate-x-1/2 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium shadow-sm ${
            saveToast === "saved"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-gray-200 bg-gray-50 text-gray-500"
          }`}
        >
          {saveToast === "saved" ? (
            <>
              <CheckCircle2 className="h-3 w-3" /> Saved
            </>
          ) : (
            <>
              <CloudOff className="h-3 w-3" /> Auto-save off
            </>
          )}
        </div>
      )}

      <div className="flex items-center gap-3">
        {/* Auto-save switch */}
        <button
          type="button"
          role="switch"
          aria-checked={autoSave}
          onClick={onAutoSaveToggle}
          title={
            autoSave
              ? "Auto-save on — click to disable"
              : "Auto-save off — click to enable"
          }
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
            autoSave ? "bg-primary-600" : "bg-gray-300"
          }`}
        >
          <span className="sr-only">Auto-save</span>
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
              autoSave ? "left-[22px]" : "left-0.5"
            }`}
          />
        </button>

        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className="flex h-9 items-center gap-2 rounded-lg bg-success px-4 text-[14px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save
        </button>

        <button
          type="button"
          onClick={onRun}
          disabled={isRunning}
          className="flex h-9 items-center gap-2 rounded-lg bg-primary-600 px-4 text-[14px] font-semibold text-white transition-colors hover:bg-primary-700 disabled:opacity-50"
        >
          {isRunning ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          Run
        </button>
      </div>
    </div>
  );
}
