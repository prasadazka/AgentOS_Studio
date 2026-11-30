"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import Button from "@/components/ui/Button";
import { EmptyState, PageBody, PageHeader, Skeleton } from "@/components/ui/Display";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { STEP_ICON } from "@/components/run/WorkflowNode";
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
      aria-busy={loading || undefined}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-rule bg-surface p-3 text-left transition-colors duration-[120ms] hover:border-rule-2 hover:bg-paper-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-wait"
    >
      <TemplateThumbnail className="h-[120px] w-full rounded-lg" />

      <span className="mt-4 flex items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-[15px] font-medium leading-5 text-ink">{template.name}</span>
        {loading ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-ink-2 motion-reduce:animate-none" strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <ArrowRight className="h-4 w-4 shrink-0 text-mute transition-transform group-hover:translate-x-0.5" strokeWidth={1.5} aria-hidden="true" />
        )}
      </span>
      <span className="mt-1.5 line-clamp-2 text-[13px] leading-[18px] text-ink-2">{template.description}</span>

      <span className="mt-3 flex flex-wrap items-center gap-1.5 pb-1">
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-mute tabular">
          {template.node_count} steps
        </span>
        {template.tags.slice(0, 3).map((tag) => (
          <span key={tag} className="inline-flex h-5 items-center rounded-md bg-sunken px-1.5 text-[12px] text-ink-2">
            {tag}
          </span>
        ))}
      </span>
      {loading && <span className="sr-only">Creating the workflow</span>}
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
      setError(`The workflow couldn’t be created from this template. ${err instanceof Error ? err.message : err}`);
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
      setError(`The workflow couldn’t be created. ${err instanceof Error ? err.message : err}`);
      setCreating(false);
    }
  }

  const visibleTemplates = showAll
    ? templates
    : templates.slice(0, PREVIEW_COUNT);

  const StartIcon = STEP_ICON.start;
  const EndIcon = STEP_ICON.end;

  return (
    <PageBody>
      <Button variant="ghost" size="sm" href="/workflows" icon={<ArrowLeft strokeWidth={1.5} />} className="-ml-3 mb-4">
        Workflows
      </Button>
      <PageHeader
        title="New workflow"
        description="Start from a template, or lay out your own on an empty canvas."
      />

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_400px]">
        {/* Templates */}
        <section aria-labelledby="templates-title" className="min-w-0">
          <h2 id="templates-title" className="text-[20px] font-medium leading-[26px] tracking-[-0.015em] text-ink">
            Start from a template
          </h2>
          <p className="mt-1 text-[14px] leading-5 text-mute">Ready-made workflows you can change in the editor.</p>

          {loadingTemplates ? (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2" aria-label="Loading templates">
              {[0, 1].map((i) => (
                <div key={i} className="flex flex-col gap-3 rounded-xl border border-rule bg-surface p-3">
                  <Skeleton height={120} radius={8} />
                  <Skeleton width="60%" height={14} />
                  <Skeleton width="85%" height={10} />
                </div>
              ))}
            </div>
          ) : templates.length === 0 ? (
            <EmptyState className="mt-5">No templates are available right now. Start from scratch instead.</EmptyState>
          ) : (
            <>
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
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
                <div className="mt-6 flex justify-center">
                  <Button variant="secondary" onClick={() => setShowAll((v) => !v)}>
                    {showAll ? "Show fewer" : `Show all ${templates.length}`}
                  </Button>
                </div>
              )}
            </>
          )}
        </section>

        {/* Start from scratch */}
        <section aria-labelledby="scratch-title" className="h-fit rounded-xl border border-rule bg-surface p-5">
          <h2 id="scratch-title" className="text-[20px] font-medium leading-[26px] tracking-[-0.015em] text-ink">
            Start from scratch
          </h2>
          <p className="mt-1 text-[14px] leading-5 text-mute">Name it, then add steps in the editor.</p>

          <form onSubmit={handleCreate} className="mt-5 flex flex-col gap-5">
            <Field label="Name">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Clean well records"
                required
              />
            </Field>

            <Field label="Description" optional>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What this workflow is for."
                rows={4}
              />
            </Field>

            <div>
              <p className="mb-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-2">It starts with</p>
              <div className="flex items-center gap-2 rounded-lg bg-paper px-3 py-3" aria-label="A Start step joined to an End step">
                <span className="flex h-9 items-center gap-2 rounded-lg border border-rule-2 bg-surface px-2.5 text-[13px] text-ink">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--step-start)]" aria-hidden="true">
                    <StartIcon className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </span>
                  Start
                </span>
                <span aria-hidden="true" className="h-px flex-1 border-t border-dashed border-rule-2" />
                <span className="text-[12px] text-mute">your steps</span>
                <span aria-hidden="true" className="h-px flex-1 border-t border-dashed border-rule-2" />
                <span className="flex h-9 items-center gap-2 rounded-lg border border-rule-2 bg-surface px-2.5 text-[13px] text-ink">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--step-end)]" aria-hidden="true">
                    <EndIcon className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </span>
                  End
                </span>
              </div>
            </div>

            {error && (
              <p role="alert" className="flex items-start gap-2 text-[13px] leading-[18px] text-[var(--no-ink)]">
                <AlertCircle className="mt-px h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                {error}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              block
              disabled={creating || !name.trim()}
              loading={creating}
              icon={<ArrowRight strokeWidth={1.5} />}
            >
              {creating ? "Creating…" : "Create and open"}
            </Button>
          </form>
        </section>
      </div>
    </PageBody>
  );
}
