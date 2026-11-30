"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  MessageSquare,
  Wrench,
  Save,
  Pencil,
  X,
  Search,
  Check,
  Loader2,
  ChevronRight,
  ChevronDown,
  Upload,
  Trash2,
} from "lucide-react";
import Drawer from "@/components/ui/Drawer";
import { api, updateAgent, API_URL } from "@/lib/api";
import { MODELS, MODEL_IDS } from "@/lib/models";
import type { Agent, Tool } from "@/types";

const MODEL_GROUPS = MODELS.reduce<Record<string, typeof MODELS>>((acc, m) => {
  (acc[m.provider] ??= []).push(m);
  return acc;
}, {});

interface AgentFile {
  filename: string;
  file_size: number;
  file_type: string;
}

const FIELD =
  "h-11 w-full rounded-lg border border-gray-200 px-3 text-[14px] text-gray-900 outline-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const LABEL = "mb-1.5 block text-[14px] font-medium leading-4 text-ink";

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function AgentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const name = params.name as string;

  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [promptOpen, setPromptOpen] = useState(false);

  // Editable fields
  const [model, setModel] = useState("");
  const [temperature, setTemperature] = useState(0);
  const [maxIterations, setMaxIterations] = useState(15);
  const [systemPrompt, setSystemPrompt] = useState("");
  const [selectedTools, setSelectedTools] = useState<string[]>([]);

  // Tools list
  const [allTools, setAllTools] = useState<Tool[]>([]);
  const [toolSearch, setToolSearch] = useState("");

  // Files
  const [files, setFiles] = useState<AgentFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadAgent = useCallback(async () => {
    try {
      const data = await api<Agent>(`/api/agents/${name}`);
      setAgent(data);
      setModel(data.model);
      setTemperature(data.temperature);
      setMaxIterations(data.max_iterations ?? 15);
      setSystemPrompt(data.system_prompt || "");
      setSelectedTools(data.tools || []);
    } catch {
      setAgent(null);
    } finally {
      setLoading(false);
    }
  }, [name]);

  const loadFiles = useCallback(async () => {
    try {
      const data = await api<{ files: AgentFile[] }>(`/api/agents/${name}/files`);
      setFiles(data.files);
    } catch {
      setFiles([]);
    }
  }, [name]);

  useEffect(() => {
    loadAgent();
    loadFiles();
  }, [loadAgent, loadFiles]);

  useEffect(() => {
    if (editing && allTools.length === 0) {
      api<{ tools: Tool[] }>("/api/tools")
        .then((d) => setAllTools(d.tools))
        .catch(() => {});
    }
  }, [editing, allTools.length]);

  function close() {
    router.push("/agents");
  }

  function startEditing() {
    if (!agent) return;
    setModel(agent.model);
    setTemperature(agent.temperature);
    setMaxIterations(agent.max_iterations ?? 15);
    setSystemPrompt(agent.system_prompt || "");
    setSelectedTools(agent.tools || []);
    setEditing(true);
    setPromptOpen(true);
    setSaveMsg(null);
  }

  async function handleSave() {
    setSaving(true);
    setSaveMsg(null);
    try {
      const result = await updateAgent(name, {
        model,
        temperature,
        max_iterations: maxIterations,
        system_prompt: systemPrompt,
        tools: selectedTools,
      });
      setAgent(result as unknown as Agent);
      setEditing(false);
      setSaveMsg("Saved");
      setTimeout(() => setSaveMsg(null), 2000);
    } catch (e) {
      setSaveMsg(`Error: ${e}`);
    } finally {
      setSaving(false);
    }
  }

  function toggleTool(toolName: string) {
    setSelectedTools((prev) =>
      prev.includes(toolName)
        ? prev.filter((t) => t !== toolName)
        : [...prev, toolName]
    );
  }

  async function uploadFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(list)) {
        const form = new FormData();
        form.append("file", file);
        await fetch(`${API_URL}/api/agents/${name}/files`, {
          method: "POST",
          body: form,
        });
      }
      await loadFiles();
    } catch (e) {
      setSaveMsg(`Upload failed: ${e}`);
    } finally {
      setUploading(false);
    }
  }

  async function deleteFile(filename: string) {
    try {
      await api(
        `/api/agents/${name}/files/${encodeURIComponent(filename)}`,
        { method: "DELETE" }
      );
      await loadFiles();
    } catch (e) {
      setSaveMsg(`Delete failed: ${e}`);
    }
  }

  const filteredTools = allTools.filter(
    (t) =>
      t.name.toLowerCase().includes(toolSearch.toLowerCase()) ||
      t.category.toLowerCase().includes(toolSearch.toLowerCase())
  );

  const toolsByCategory = filteredTools.reduce<Record<string, Tool[]>>(
    (acc, t) => {
      (acc[t.category] ??= []).push(t);
      return acc;
    },
    {}
  );

  if (loading) {
    return (
      <Drawer title="Loading..." onClose={close}>
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-primary-600" />
        </div>
      </Drawer>
    );
  }

  if (!agent) {
    return (
      <Drawer title="Agent not found" onClose={close}>
        <p className="text-[14px] text-gray-500">
          Agent &quot;{name}&quot; not found.
        </p>
      </Drawer>
    );
  }

  return (
    <Drawer
      title={agent.name}
      subtitle={agent.is_default ? "Built-in agent" : "Custom agent"}
      onClose={close}
      footer={
        <>
          {saveMsg && (
            <span
              className={`mr-auto text-[13px] font-medium ${
                saveMsg.startsWith("Error") || saveMsg.includes("failed")
                  ? "text-danger"
                  : "text-success"
              }`}
            >
              {saveMsg}
            </span>
          )}

          {editing ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setSaveMsg(null);
                }}
                className="flex h-10 items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-[14px] font-medium text-gray-900 transition-colors hover:bg-gray-50"
              >
                <X className="h-4 w-4" />
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex h-10 items-center gap-2 rounded-lg bg-primary-600 px-4 text-[14px] font-medium text-white transition-colors hover:bg-primary-700 disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {saving ? "Saving..." : "Save"}
              </button>
            </>
          ) : (
            <Link
              href={`/agents/${name}/chat`}
              className="flex h-10 items-center gap-2 rounded-lg bg-primary-600 px-4 text-[14px] font-medium text-white transition-colors hover:bg-primary-700"
            >
              <MessageSquare className="h-4 w-4" />
              Open chat
            </Link>
          )}
        </>
      }
    >
      <p className="text-[12px] font-medium font-mono uppercase tracking-[0.08em] text-gray-700">
        Configuration
      </p>

      {/* Model / Temperature / Max Iterations */}
      <div className="mt-4 grid grid-cols-[1fr_88px_104px] gap-3">
        <div>
          <label htmlFor="agent-model" className={LABEL}>
            Model
          </label>
          {editing ? (
            <select
              id="agent-model"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className={`${FIELD} cursor-pointer bg-white`}
            >
              {Object.entries(MODEL_GROUPS).map(([provider, models]) => (
                <optgroup key={provider} label={provider}>
                  {models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label} ({m.context})
                    </option>
                  ))}
                </optgroup>
              ))}
              {!MODEL_IDS.includes(model) && model && (
                <option value={model}>{model}</option>
              )}
            </select>
          ) : (
            <div className={`${FIELD} flex items-center`}>{agent.model}</div>
          )}
        </div>

        <div>
          <label htmlFor="agent-temp" className={LABEL}>
            Temperature
          </label>
          {editing ? (
            <input
              id="agent-temp"
              type="number"
              min={0}
              max={2}
              step={0.1}
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value) || 0)}
              className={FIELD}
            />
          ) : (
            <div className={`${FIELD} flex items-center`}>
              {agent.temperature}
            </div>
          )}
        </div>

        <div>
          <label htmlFor="agent-iters" className={LABEL}>
            Iteration limit
          </label>
          {editing ? (
            <input
              id="agent-iters"
              type="number"
              min={1}
              max={50}
              value={maxIterations}
              onChange={(e) => setMaxIterations(parseInt(e.target.value) || 15)}
              className={FIELD}
            />
          ) : (
            <div className={`${FIELD} flex items-center`}>
              {agent.max_iterations ?? 15}
            </div>
          )}
        </div>
      </div>

      {/* Tools */}
      <div className="mt-7 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-[16px] font-medium text-gray-900">
          <Wrench className="h-5 w-5 text-gray-700" strokeWidth={1.8} />
          Tools ({editing ? selectedTools.length : agent.tools.length})
        </h3>
        {!editing && (
          <button
            type="button"
            onClick={startEditing}
            className="flex h-9 items-center gap-2 rounded-lg bg-primary-50 px-3.5 text-[14px] font-medium text-gray-900 transition-colors hover:bg-primary-100"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </button>
        )}
      </div>

      {editing ? (
        <div className="mt-3 rounded-lg border border-gray-200">
          <div className="relative border-b border-gray-200">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search tools..."
              value={toolSearch}
              onChange={(e) => setToolSearch(e.target.value)}
              className="h-10 w-full bg-transparent pl-9 pr-3 text-[13px] outline-none placeholder:text-mute"
            />
          </div>
          <div className="max-h-64 space-y-2 overflow-y-auto p-2">
            {Object.entries(toolsByCategory).map(([cat, tools]) => (
              <div key={cat}>
                <div className="px-1.5 py-1 text-[11px] font-medium font-mono uppercase tracking-[0.08em] text-gray-400">
                  {cat}
                </div>
                <div className="space-y-0.5">
                  {tools.map((t) => (
                    <label
                      key={t.name}
                      className={`flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[13px] transition-colors ${
                        selectedTools.includes(t.name)
                          ? "bg-primary-50 text-primary-600"
                          : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedTools.includes(t.name)}
                        onChange={() => toggleTool(t.name)}
                        className="rounded accent-primary-600"
                      />
                      <span className="font-medium">{t.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
            {filteredTools.length === 0 && (
              <div className="py-4 text-center text-xs text-gray-400">
                No tools match &quot;{toolSearch}&quot;
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {agent.tools.map((tool) => (
            <span
              key={tool}
              className="flex h-7 items-center rounded-full bg-primary-50 px-3 text-[12px] text-gray-700"
            >
              {tool}
            </span>
          ))}
          {agent.tools.length === 0 && (
            <span className="text-[13px] text-gray-400">
              No tools configured
            </span>
          )}
        </div>
      )}

      {/* System Prompt — collapsible */}
      <div className="mt-7 overflow-hidden rounded-lg border border-gray-200">
        <button
          type="button"
          onClick={() => setPromptOpen((v) => !v)}
          aria-expanded={promptOpen}
          className="flex h-12 w-full items-center gap-2 px-4 text-left text-[15px] font-medium text-gray-900 transition-colors hover:bg-gray-50"
        >
          {promptOpen ? (
            <ChevronDown className="h-4 w-4 text-gray-500" />
          ) : (
            <ChevronRight className="h-4 w-4 text-gray-500" />
          )}
          Instructions
        </button>

        {promptOpen &&
          (editing ? (
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={14}
              placeholder="Enter system prompt..."
              className="w-full resize-y border-t border-gray-200 p-4 font-mono text-[12px] leading-5 text-gray-900 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            />
          ) : (
            <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap border-t border-gray-200 p-4 font-mono text-[12px] leading-5 text-gray-700">
              {agent.system_prompt || "No system prompt configured."}
            </pre>
          ))}
      </div>

      {/* Files */}
      <h3 className="mt-7 text-[16px] font-medium text-gray-900">
        Files ({files.length})
      </h3>

      {files.length > 0 && (
        <ul className="mt-3 flex flex-col gap-1.5">
          {files.map((f) => (
            <li
              key={f.filename}
              className="group flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] text-gray-900">
                  {f.filename}
                </span>
                <span className="text-[11px] text-gray-500">
                  {formatSize(f.file_size)}
                </span>
              </span>
              <button
                type="button"
                onClick={() => deleteFile(f.filename)}
                aria-label={`Delete ${f.filename}`}
                className="rounded p-1 text-gray-400 opacity-0 transition-all hover:bg-[var(--no-bg)] hover:text-danger group-hover:opacity-100"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          uploadFiles(e.dataTransfer.files);
        }}
        className={`mt-3 flex w-full flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-4 py-8 transition-colors ${
          dragOver
            ? "border-primary-600 bg-primary-50"
            : "border-gray-300 bg-gray-50 hover:border-primary-400"
        }`}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Upload className="h-5 w-5" strokeWidth={1.8} />
          )}
        </span>
        <span className="text-center">
          <span className="block text-[15px] font-medium text-gray-900">
            {uploading ? "Uploading..." : "Drop files here or click to upload"}
          </span>
          <span className="mt-0.5 block text-[13px] text-gray-500">
            Supports CSV, JSON, Excel, Parquet, PDF
          </span>
        </span>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        aria-label="Upload agent files"
        accept=".csv,.json,.xlsx,.xls,.parquet,.pdf,.txt,.md"
        onChange={(e) => uploadFiles(e.target.files)}
      />

      {saveMsg === "Saved" && (
        <p className="mt-4 flex items-center gap-1 text-[13px] font-medium text-success">
          <Check className="h-3.5 w-3.5" /> Saved
        </p>
      )}
    </Drawer>
  );
}
