"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Plus,
  X,
  Loader2,
} from "lucide-react";
import Modal from "@/components/ui/Modal";
import { api } from "@/lib/api";
import { MODELS, MODEL_IDS } from "@/lib/models";
import type { Agent, Tool } from "@/types";

// Group models by provider
const MODEL_GROUPS = MODELS.reduce<Record<string, typeof MODELS>>((acc, m) => {
  (acc[m.provider] ??= []).push(m);
  return acc;
}, {});

type Step = "describe" | "review" | "manual";

const FIELD =
  "h-9 w-full rounded-lg border border-gray-200 px-3 text-[13px] text-gray-900 outline-none transition-colors placeholder:text-[#A5A6B5] focus:border-primary-600 focus:ring-4 focus:ring-primary-600/10";
const LABEL = "text-[14px] font-semibold leading-4 text-black";

export default function CreateAgentPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("manual");
  const [tools, setTools] = useState<Tool[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Step 1: Description
  const [description, setDescription] = useState("");
  const [generating, setGenerating] = useState(false);

  // Step 2: Generated / editable config
  const [name, setName] = useState("");
  const [model, setModel] = useState("gpt-4o-mini");
  const [temperature, setTemperature] = useState(0);
  const [maxIterations, setMaxIterations] = useState(15);
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [systemPrompt, setSystemPrompt] = useState("");
  const [toolSearch, setToolSearch] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api<{ tools: Tool[] }>("/api/tools").then((data) => setTools(data.tools));
  }, []);

  // Track the name that was saved on the backend (from generate)
  const [savedName, setSavedName] = useState("");

  function close() {
    router.push("/agents");
  }

  // --- Smart Generate ---
  async function handleGenerate() {
    if (!description.trim()) return;
    setError(null);
    setGenerating(true);
    try {
      const result = await api<Agent>("/api/agents/generate", {
        method: "POST",
        body: JSON.stringify({ description: description.trim() }),
      });

      // Fill form with AI-generated config
      setName(result.name || "");
      setSavedName(result.name || "");
      setSelectedTools(result.tools || []);
      setSystemPrompt(result.system_prompt || "");
      setTemperature(result.temperature ?? 0);
      setMaxIterations(result.max_iterations ?? 15);
      setModel(result.model || "gpt-4o-mini");
      setStep("review");
    } catch (e) {
      setError(`Generation failed: ${e}`);
    } finally {
      setGenerating(false);
    }
  }

  // --- Save and Chat (from review step) ---
  async function handleSaveAndChat() {
    if (!name.trim()) return setError("Agent name is required.");
    setError(null);
    setSaving(true);
    try {
      // Delete the old generated agent if the name changed
      if (savedName && savedName !== name.trim()) {
        try {
          await api(`/api/agents/${encodeURIComponent(savedName)}`, {
            method: "DELETE",
          });
        } catch {
          // ignore if delete fails (might not exist)
        }
      }

      await api("/api/agents", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          tools: selectedTools,
          model,
          temperature,
          system_prompt: systemPrompt || null,
          max_iterations: maxIterations,
        }),
      });

      router.push(`/agents/${encodeURIComponent(name.trim())}/chat`);
    } catch (e) {
      setError(`Failed to save agent: ${e}`);
      setSaving(false);
    }
  }

  // --- Manual Create ---
  async function handleCreate() {
    if (!name.trim()) return setError("Agent name is required.");
    setError(null);
    setSaving(true);
    try {
      await api("/api/agents", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          tools: selectedTools,
          model,
          temperature,
          system_prompt: systemPrompt || null,
          max_iterations: maxIterations,
        }),
      });
      router.push("/agents");
    } catch (e) {
      setError(`Failed to create agent: ${e}`);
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

  const filteredTools = tools.filter(
    (t) =>
      t.name.toLowerCase().includes(toolSearch.toLowerCase()) ||
      t.category.toLowerCase().includes(toolSearch.toLowerCase())
  );

  const title =
    step === "describe"
      ? "Describe Your Agent"
      : step === "review"
        ? "Review Generated Agent"
        : "Create New Agent";

  return (
    <Modal
      title={title}
      onClose={close}
      footer={
        <>
          {step === "review" ? (
            <button
              type="button"
              onClick={() => setStep("describe")}
              className="flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-[14px] font-semibold text-gray-900 transition-colors hover:bg-gray-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Re-describe
            </button>
          ) : (
            <button
              type="button"
              onClick={close}
              className="flex h-10 items-center justify-center rounded-lg border border-gray-200 bg-white px-4 text-[14px] font-semibold text-gray-900 transition-colors hover:bg-gray-50"
            >
              Close
            </button>
          )}

          {step === "describe" && (
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating || !description.trim()}
              className="flex h-10 items-center justify-center gap-2 rounded-lg bg-primary-600 px-4 text-[14px] font-semibold text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {generating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {generating ? "Generating..." : "Generate Agent"}
            </button>
          )}

          {step === "review" && (
            <button
              type="button"
              onClick={handleSaveAndChat}
              disabled={saving || !name.trim()}
              className="flex h-10 items-center justify-center gap-2 rounded-lg bg-primary-600 px-4 text-[14px] font-semibold text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowRight className="h-4 w-4" />
              )}
              {saving ? "Saving..." : "Save & Start Chatting"}
            </button>
          )}

          {step === "manual" && (
            <button
              type="button"
              onClick={handleCreate}
              disabled={saving || !name.trim()}
              className="flex h-10 items-center justify-center gap-2 rounded-lg bg-primary-600 px-4 text-[14px] font-semibold text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="h-4 w-4" strokeWidth={2.4} />
              {saving ? "Creating..." : "Create Agent"}
            </button>
          )}
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {/* Mode toggle */}
        {step !== "review" && (
          <div className="flex items-center justify-between">
            <p className="text-[13px] leading-5 text-[#A5A6B5]">
              {step === "manual"
                ? "Configure the agent's model, tools and prompt."
                : "AI will write the prompt, pick tools, and configure everything."}
            </p>
            <button
              type="button"
              onClick={() => {
                setStep(step === "manual" ? "describe" : "manual");
                setError(null);
              }}
              className="shrink-0 text-[13px] font-semibold text-primary-600 hover:text-primary-700"
            >
              {step === "manual" ? "Use AI instead" : "Configure manually"}
            </button>
          </div>
        )}

        {/* ========== STEP 1: Describe ========== */}
        {step === "describe" && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="agent-description" className={LABEL}>
              What should this agent do?
            </label>
            <textarea
              id="agent-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., A data analyst agent that can read CSV files, clean data, run SQL queries, and create visualizations..."
              disabled={generating}
              className="h-[200px] w-full resize-none rounded-lg border border-gray-200 p-3 text-[12px] leading-5 text-gray-900 outline-none transition-colors placeholder:text-[#A5A6B5] focus:border-primary-600 focus:ring-4 focus:ring-primary-600/10 disabled:opacity-50"
            />
          </div>
        )}

        {/* ========== STEP 2 / MANUAL: shared config fields ========== */}
        {step !== "describe" && (
          <>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="agent-name" className={LABEL}>
                Agent Name
              </label>
              <input
                id="agent-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError(null);
                }}
                placeholder="e.g., ResearchAssistant"
                className={FIELD}
              />
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="agent-model" className={LABEL}>
                  Model
                </label>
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
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="agent-temperature" className={LABEL}>
                  Temperature: {temperature}
                </label>
                <input
                  id="agent-temperature"
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="mt-3 w-full accent-primary-600"
                />
              </div>
            </div>

            {step === "review" && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="agent-iterations" className={LABEL}>
                  Max Iterations: {maxIterations}
                </label>
                <input
                  id="agent-iterations"
                  type="range"
                  min="5"
                  max="75"
                  step="5"
                  value={maxIterations}
                  onChange={(e) => setMaxIterations(parseInt(e.target.value))}
                  className="mt-1 w-full accent-primary-600"
                />
              </div>
            )}

            {/* Tools */}
            <div className="flex flex-col gap-1.5">
              <label className={LABEL}>
                Tools ({selectedTools.length} selected)
              </label>

              {selectedTools.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selectedTools.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 rounded-md bg-primary-50 px-2 py-1 text-[12px] text-primary-600"
                    >
                      {t}
                      <button
                        type="button"
                        onClick={() => toggleTool(t)}
                        aria-label={`Remove ${t}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <input
                type="text"
                placeholder="Search tools..."
                value={toolSearch}
                onChange={(e) => setToolSearch(e.target.value)}
                className={FIELD}
              />

              <div className="max-h-[180px] overflow-y-auto rounded-lg border border-gray-200">
                {filteredTools.map((tool) => (
                  <label
                    key={tool.name}
                    className="flex cursor-pointer items-center gap-2.5 border-b border-gray-100 px-3 py-2 text-[13px] last:border-0 hover:bg-gray-50"
                  >
                    <input
                      type="checkbox"
                      checked={selectedTools.includes(tool.name)}
                      onChange={() => toggleTool(tool.name)}
                      className="rounded accent-primary-600"
                    />
                    <span className="text-gray-900">{tool.name}</span>
                    <span className="ml-auto rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-500">
                      {tool.category}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* System Prompt — 688x200 in the export */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="agent-prompt" className={LABEL}>
                System Prompt
              </label>
              <textarea
                id="agent-prompt"
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                placeholder="You are a helpful AI assistant..."
                className="h-[200px] w-full resize-none rounded-lg border border-gray-200 p-3 text-[12px] leading-5 text-gray-900 outline-none transition-colors placeholder:text-[#A5A6B5] focus:border-primary-600 focus:ring-4 focus:ring-primary-600/10"
              />
            </div>
          </>
        )}

        {error && (
          <p role="alert" className="text-[13px] font-medium text-danger">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}
