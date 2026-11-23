"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft,
  LayoutGrid,
  GitBranch,
  ArrowRight,
  Loader2,
  Network,
} from "lucide-react";
import TemplateThumbnail from "@/components/workflows/TemplateThumbnail";
import { api } from "@/lib/api";
import type { WorkflowTemplate } from "@/types";

/** How many templates show before "View All". */
const PREVIEW_COUNT = 4;

// Default graph with Start and End nodes pre-placed
const DEFAULT_GRAPH = {
  nodes: [
    {
      id: "start_1",
      type: "start",
      position: { x: 100, y: 250 },
      data: { type: "start", label: "Start" },
    },
    {
      id: "end_1",
      type: "end",
      position: { x: 700, y: 250 },
      data: { type: "end", label: "End" },
    },
  ],
  edges: [],
};

function TemplateCard({
  template,
  onClick,
  loading,
}: {
  template: WorkflowTemplate;
  onClick: () => void;
  loading: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-[#EEF2F6] bg-white p-3 text-left transition-shadow hover:shadow-card-hover disabled:cursor-wait"
    >
      {loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-white/80">
          <Loader2 className="h-5 w-5 animate-spin text-primary-600" />
        </div>
      )}

      <TemplateThumbnail className="h-[150px] w-full rounded-lg" />

      <h3 className="mt-4 truncate text-[18px] font-bold leading-6 text-gray-900">
        {template.name}
      </h3>
      <p className="mt-2 line-clamp-2 text-[14px] leading-5 text-gray-700">
        {template.description}
      </p>

      <div className="mt-3 flex items-center gap-3 pb-1">
        <span className="flex shrink-0 items-center gap-1.5 text-[12px] font-semibold text-gray-700">
          <GitBranch className="h-4 w-4 text-gray-500" strokeWidth={1.6} />
          Nodes: {template.node_count}
        </span>
        <span aria-hidden="true" className="h-[15px] w-px bg-gray-200" />
        <span className="flex min-w-0 flex-wrap gap-1.5">
          {template.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="flex h-5 items-center gap-1 rounded-full bg-primary-50 px-2 text-[11px] text-gray-700"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
              {tag}
            </span>
          ))}
        </span>
      </div>
    </button>
  );
}

export default function NewWorkflowPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [templates, setTemplates] = useState<WorkflowTemplate[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [creatingTemplate, setCreatingTemplate] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ templates: WorkflowTemplate[] }>("/api/workflow-templates")
      .then((data) => setTemplates(data.templates))
      .catch(() => {})
      .finally(() => setLoadingTemplates(false));
  }, []);

  async function handleTemplateSelect(template: WorkflowTemplate) {
    setError(null);
    setCreatingTemplate(template.id);
    try {
      const wf = await api<{ id: string }>("/api/workflows", {
        method: "POST",
        body: JSON.stringify({
          name: template.name,
          description: template.description,
          template_id: template.id,
        }),
      });
      router.push(`/workflows/${wf.id}`);
    } catch (err) {
      setError(`Failed to create from template: ${err}`);
      setCreatingTemplate(null);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setError(null);
    setCreating(true);
    try {
      const wf = await api<{ id: string }>("/api/workflows", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          description,
          graph_json: DEFAULT_GRAPH,
        }),
      });
      router.push(`/workflows/${wf.id}`);
    } catch (err) {
      setError(`Failed to create: ${err}`);
      setCreating(false);
    }
  }

  const visibleTemplates = showAll
    ? templates
    : templates.slice(0, PREVIEW_COUNT);

  return (
    <div className="min-h-full bg-white">
      {/* Back link */}
      <div className="flex h-[70px] items-center border-b border-gray-200 px-[30px]">
        <Link
          href="/workflows"
          className="flex items-center gap-2 text-[16px] font-semibold text-gray-900 transition-colors hover:text-primary-600"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={2} />
          Back to Workflow
        </Link>
      </div>

      <div className="flex flex-col gap-10 px-[30px] py-8 xl:flex-row xl:gap-0">
        {/* ── Templates ─────────────────────────────── */}
        <section className="min-w-0 flex-1 xl:pr-10">
          <h2 className="flex items-center gap-3 text-[24px] font-bold leading-7 text-primary-600">
            <LayoutGrid className="h-6 w-6" strokeWidth={2} />
            Start from a Template
          </h2>
          <p className="mt-1.5 text-[14px] leading-5 text-gray-700">
            Pre-built workflows you can customize in the visual editor
          </p>

          {loadingTemplates ? (
            <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-2">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="h-[320px] animate-pulse rounded-xl border border-[#EEF2F6] bg-white"
                />
              ))}
            </div>
          ) : templates.length === 0 ? (
            <p className="mt-6 text-sm text-gray-500">
              No templates available.
            </p>
          ) : (
            <>
              <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-2">
                {visibleTemplates.map((t) => (
                  <TemplateCard
                    key={t.id}
                    template={t}
                    onClick={() => handleTemplateSelect(t)}
                    loading={creatingTemplate === t.id}
                  />
                ))}
              </div>

              {templates.length > PREVIEW_COUNT && (
                <div className="mt-8 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAll((v) => !v)}
                    className="flex h-10 items-center justify-center rounded-lg border border-gray-500 px-5 text-[14px] font-semibold text-gray-900 transition-colors hover:bg-gray-50"
                  >
                    {showAll ? "Show Less" : "View All"}
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {/* ── Create your own ───────────────────────── */}
        <section className="w-full shrink-0 border-gray-200 xl:w-[665px] xl:border-l xl:pl-10">
          <h2 className="flex items-center gap-3 text-[24px] font-bold leading-7 text-primary-600">
            <Network className="h-6 w-6" strokeWidth={2} />
            Create Own Workflow
          </h2>
          <p className="mt-1.5 text-[14px] leading-5 text-gray-700">
            Customize your workflow to fit your specific needs.
          </p>

          <form onSubmit={handleCreate} className="mt-7 flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="workflow-name"
                className="text-[14px] font-semibold leading-4 text-black"
              >
                Workflow Name
              </label>
              <input
                id="workflow-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Eg: Pipeline Management or Support Manager"
                required
                className="h-10 w-full rounded-lg border border-gray-200 px-3 text-[13px] text-gray-900 outline-none transition-colors placeholder:text-[#A5A6B5] focus:border-primary-600 focus:ring-4 focus:ring-primary-600/10"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="workflow-description"
                className="text-[14px] font-semibold leading-4 text-black"
              >
                Description (optional)
              </label>
              <textarea
                id="workflow-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the purpose and functionality of this workflow."
                className="h-[157px] w-full resize-none rounded-lg border border-gray-200 p-3 text-[13px] leading-5 text-gray-900 outline-none transition-colors placeholder:text-[#A5A6B5] focus:border-primary-600 focus:ring-4 focus:ring-primary-600/10"
              />
            </div>

            {/* Starting graph preview */}
            <div className="flex flex-col gap-2">
              <p className="text-[14px] font-semibold leading-4 text-black">
                YOUR WORKFLOW WILL START WITH:
              </p>
              <div className="flex items-center rounded-lg border border-gray-200 px-3 py-3">
                <span className="flex h-11 w-[91px] shrink-0 items-center justify-center rounded-lg bg-[#8CDB99] text-[12px] leading-[18px] text-[#080D34]">
                  START
                </span>
                <span
                  aria-hidden="true"
                  className="h-px flex-1 border-t border-dashed border-gray-300"
                />
                <span className="flex h-14 w-28 shrink-0 items-center justify-center rounded-lg bg-primary-50 px-2 text-center text-[12px] leading-[18px] text-gray-500">
                  Drag and Drop the nodes
                </span>
                <span
                  aria-hidden="true"
                  className="h-px flex-1 border-t border-dashed border-gray-300"
                />
                <span className="flex h-11 w-[91px] shrink-0 items-center justify-center rounded-lg bg-[#F59494] text-[12px] leading-[18px] text-[#080D34]">
                  END
                </span>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-[13px] font-medium text-danger">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={creating || !name.trim()}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary-600 text-[15px] font-semibold text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {creating ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <ArrowRight className="h-5 w-5" strokeWidth={2.2} />
              )}
              {creating ? "Creating..." : "Create and Open Editor"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
