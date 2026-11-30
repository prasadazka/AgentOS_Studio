"use client";

import { useState, useEffect, useRef } from "react";
import { Play, Upload, Loader2, CheckCircle2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import { uploadWorkflowFile } from "@/lib/api";
import type { WorkflowInputField } from "@/types";

interface WorkflowInputDialogProps {
  workflowId: string;
  workflowName: string;
  fields: WorkflowInputField[];
  onSubmit: (values: Record<string, string>) => void;
  onCancel: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function WorkflowInputDialog({ workflowId, workflowName, fields, onSubmit, onCancel }: WorkflowInputDialogProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Track file upload state per field
  const [fileUploading, setFileUploading] = useState<Record<string, boolean>>({});
  const [fileNames, setFileNames] = useState<Record<string, { name: string; size: number }>>({});
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Initialize defaults
  useEffect(() => {
    const defaults: Record<string, string> = {};
    for (const f of fields) {
      defaults[f.name] = f.defaultValue || "";
    }
    setValues(defaults);
  }, [fields]);

  const setValue = (name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleFileSelect = async (fieldName: string, file: File) => {
    setFileUploading((prev) => ({ ...prev, [fieldName]: true }));
    setErrors((prev) => ({ ...prev, [fieldName]: "" }));

    try {
      const result = await uploadWorkflowFile(workflowId, file);
      setValue(fieldName, result.filepath);
      setFileNames((prev) => ({ ...prev, [fieldName]: { name: result.filename, size: result.file_size } }));
    } catch (e) {
      setErrors((prev) => ({ ...prev, [fieldName]: e instanceof Error ? e.message : "Upload failed" }));
    } finally {
      setFileUploading((prev) => ({ ...prev, [fieldName]: false }));
    }
  };

  // Backend-managed fields: always hidden and never required, regardless of
  // what's saved in the workflow graph. (Older workflows created before these
  // were auto-routed still have `output_path: required:true` in their graph;
  // we override here so the UI matches the new behavior.)
  const AUTO_MANAGED_FIELDS = new Set(["output_path"]);
  const isAutoManaged = (f: WorkflowInputField) => f.hidden || AUTO_MANAGED_FIELDS.has(f.name);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Block submit if any file is still uploading
    if (Object.values(fileUploading).some(Boolean)) return;

    // Validate required fields (only the ones visible to the user)
    const newErrors: Record<string, string> = {};
    for (const f of fields) {
      if (isAutoManaged(f)) continue;
      if (f.required && !values[f.name]?.trim()) {
        newErrors[f.name] = `${f.label} is required`;
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit(values);
  };

  // Skip hidden / auto-managed fields from rendering (their values still submit via `values`)
  const visibleFields = fields.filter((f) => !isAutoManaged(f));
  // If no fields configured, show simple text input
  const hasFields = visibleFields.length > 0;
  const isAnyUploading = Object.values(fileUploading).some(Boolean);

  return (
    <Dialog
      open
      onClose={onCancel}
      title="Run workflow"
      description={workflowName}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="run-inputs-form"
            disabled={isAnyUploading}
            loading={isAnyUploading}
            icon={<Play strokeWidth={1.5} />}
          >
            {isAnyUploading ? "Uploading…" : "Run"}
          </Button>
        </>
      }
    >
        {/* Form */}
        <form id="run-inputs-form" onSubmit={handleSubmit} className="space-y-4">
          {hasFields ? (
            visibleFields.map((field) => (
              <div key={field.name}>
                <label className="mb-1.5 flex items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-2">
                  {field.label}
                  {field.required && <span className="font-sans normal-case tracking-normal text-mute">(required)</span>}
                </label>

                {field.type === "text" && (
                  <input
                    type="text"
                    value={values[field.name] || ""}
                    onChange={(e) => setValue(field.name, e.target.value)}
                    placeholder={field.placeholder || ""}
                    className="h-10 w-full rounded-lg border border-rule-2 bg-surface px-3 text-[14px] text-ink outline-none placeholder:text-mute focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  />
                )}

                {field.type === "textarea" && (
                  <textarea
                    value={values[field.name] || ""}
                    onChange={(e) => setValue(field.name, e.target.value)}
                    placeholder={field.placeholder || ""}
                    rows={3}
                    className="w-full rounded-lg border border-rule-2 bg-surface px-3 py-2 text-[14px] leading-5 text-ink outline-none placeholder:text-mute focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink resize-y"
                  />
                )}

                {field.type === "number" && (
                  <input
                    type="number"
                    value={values[field.name] || ""}
                    onChange={(e) => setValue(field.name, e.target.value)}
                    placeholder={field.placeholder || ""}
                    className="h-10 w-full rounded-lg border border-rule-2 bg-surface px-3 text-[14px] text-ink outline-none placeholder:text-mute focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  />
                )}

                {field.type === "select" && (
                  <select
                    value={values[field.name] || ""}
                    onChange={(e) => setValue(field.name, e.target.value)}
                    title={field.label}
                    className="h-10 w-full rounded-lg border border-rule-2 bg-surface px-3 text-[14px] text-ink outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    <option value="">{field.placeholder || "Select..."}</option>
                    {(field.options || []).map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                )}

                {field.type === "file" && (
                  <div>
                    <input
                      ref={(el) => { fileInputRefs.current[field.name] = el; }}
                      type="file"
                      title={`Upload ${field.label}`}
                      className="hidden"
                      accept=".txt,.csv,.json,.xlsx,.pdf,.py,.yaml,.yml,.log,.db,.parquet"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileSelect(field.name, file);
                        e.target.value = "";
                      }}
                    />

                    {/* File selected state */}
                    {values[field.name] && fileNames[field.name] ? (
                      <div className="flex items-center gap-2 px-3 py-2 bg-[var(--ok-bg)] border border-[rgba(31,138,91,0.3)] rounded-lg">
                        <CheckCircle2 className="w-4 h-4 text-[var(--ok)] flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-[var(--ok-ink)] truncate">{fileNames[field.name].name}</p>
                          <p className="text-[11px] text-[var(--ok)]">{formatBytes(fileNames[field.name].size)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => fileInputRefs.current[field.name]?.click()}
                          className="text-[11px] text-[var(--ok)] hover:text-[var(--ok-ink)] font-medium px-2 py-1 rounded hover:bg-[var(--ok-bg)]"
                        >
                          Change
                        </button>
                      </div>
                    ) : fileUploading[field.name] ? (
                      /* Uploading state */
                      <div className="flex items-center gap-2 px-3 py-3 bg-sunken border border-rule rounded-lg">
                        <Loader2 className="w-4 h-4 text-ink-2 animate-spin flex-shrink-0" />
                        <span className="text-[13px] text-ink-2">Uploading…</span>
                      </div>
                    ) : (
                      /* Empty state — browse button */
                      <button
                        type="button"
                        onClick={() => fileInputRefs.current[field.name]?.click()}
                        className="w-full flex items-center gap-3 px-3 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-400 hover:bg-gray-50 transition-colors group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center group-hover:bg-primary-50">
                          <Upload className="w-4 h-4 text-gray-400 group-hover:text-primary-500" />
                        </div>
                        <div className="text-left">
                          <p className="text-xs font-medium text-gray-600 group-hover:text-primary-600">Browse files</p>
                          <p className="text-[11px] text-gray-400">{field.placeholder || "TXT, CSV, JSON, PDF, XLSX..."}</p>
                        </div>
                      </button>
                    )}
                  </div>
                )}

                {errors[field.name] && (
                  <p className="mt-1 text-[13px] leading-[18px] text-[var(--no-ink)]" role="alert">{errors[field.name]}</p>
                )}
              </div>
            ))
          ) : (
            /* Fallback: simple text input when no fields configured */
            <div>
              <label className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-2">Input</label>
              <textarea
                value={values["_input"] || ""}
                onChange={(e) => setValue("_input", e.target.value)}
                placeholder="What should this run work on? (optional)"
                rows={3}
                className="w-full rounded-lg border border-rule-2 bg-surface px-3 py-2 text-[14px] leading-5 text-ink outline-none placeholder:text-mute focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink resize-y"
                autoFocus
              />
              <p className="mt-1 text-[13px] leading-[18px] text-mute">
                To ask for specific inputs, select the Start step and add fields.
              </p>
            </div>
          )}

        </form>
    </Dialog>
  );
}
