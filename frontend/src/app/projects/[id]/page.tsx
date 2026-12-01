"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  MessageSquare,
  Wrench,
  Cpu,
  Thermometer,
  Repeat,
  Pencil,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { Card, ErrorState, PageBody, PageHeader, Skeleton } from "@/components/ui/Display";
import FileUpload from "@/components/projects/FileUpload";
import { api } from "@/lib/api";
import type { Project, ProjectFile, Agent } from "@/types";

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);
  const [promptExpanded, setPromptExpanded] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [proj, filesData] = await Promise.all([
        api<Project>(`/api/projects/${id}`),
        api<{ files: ProjectFile[] }>(`/api/projects/${id}/files`),
      ]);
      setProject(proj);
      setFiles(filesData.files);

      // Load agent details
      try {
        const agentData = await api<Agent>(`/api/agents/${proj.agent_name}`);
        setAgent(agentData);
      } catch {
        setAgent(null);
      }
    } catch (e) {
      console.error("Failed to load project:", e);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <PageBody>
        <div className="grid gap-4" aria-label="Loading project">
          <Skeleton width={120} height={12} />
          <Skeleton width={280} height={24} />
          <Skeleton width="50%" height={12} />
          <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
            <Skeleton height={220} radius={12} />
            <Skeleton height={220} radius={12} />
          </div>
        </div>
      </PageBody>
    );
  }

  if (!project) {
    return (
      <PageBody>
        <ErrorState
          title="This project couldn’t be opened"
          action={
            <Button variant="secondary" href="/projects">
              Back to projects
            </Button>
          }
        >
          It may have been deleted, or the server didn’t answer. Check the project list, then try again.
        </ErrorState>
      </PageBody>
    );
  }

  return (
    <PageBody>
      <Button variant="ghost" size="sm" href="/projects" icon={<ArrowLeft strokeWidth={1.5} />} className="-ml-3 mb-4">
        Projects
      </Button>
      <PageHeader
        title={project.name}
        description={project.description || "No description."}
        actions={
          <Button href={`/projects/${id}/chat`} icon={<MessageSquare strokeWidth={1.5} />}>
            Open chat
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        {/* Files */}
        <section aria-labelledby="files-title" className="min-w-0">
          <h2 id="files-title" className="mb-3 text-[20px] font-medium leading-[26px] tracking-[-0.015em] text-ink">
            Files <span className="font-mono text-[13px] font-normal text-mute tabular">{files.length}</span>
          </h2>
          <FileUpload projectId={id} files={files} onFilesChange={loadData} />
        </section>

        {/* The project's agent */}
        <Card
          className="h-fit"
          title={project.agent_name}
          description="Answers questions about this project’s files."
          actions={
            <Button variant="secondary" size="sm" href={`/agents/${project.agent_name}`} icon={<Pencil strokeWidth={1.5} />}>
              Edit
            </Button>
          }
        >
          {agent ? (
            <div className="grid gap-5">
              <dl className="grid divide-y divide-rule rounded-lg bg-sunken px-3">
                {[
                  { icon: Cpu, label: "Model", value: agent.model },
                  { icon: Thermometer, label: "Temperature", value: String(agent.temperature) },
                  { icon: Repeat, label: "Iterations", value: String(agent.max_iterations ?? 15) },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex min-h-10 items-center justify-between gap-3">
                    <dt className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-mute">
                      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      {label}
                    </dt>
                    <dd className="min-w-0 truncate font-mono text-[13px] text-ink tabular">{value}</dd>
                  </div>
                ))}
              </dl>

              <div>
                <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-2">
                  <Wrench className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  Tools <span className="text-mute tabular">{agent.tools.length}</span>
                </p>
                {agent.tools.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {agent.tools.map((tool) => (
                      <span key={tool} className="inline-flex h-6 items-center rounded-md bg-sunken px-2 font-mono text-[12px] text-ink-2">
                        {tool}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[13px] text-mute">This agent has no tools yet.</p>
                )}
              </div>

              {agent.system_prompt && (
                <div>
                  <button
                    type="button"
                    onClick={() => setPromptExpanded(!promptExpanded)}
                    aria-expanded={promptExpanded}
                    className="flex min-h-8 items-center gap-1.5 rounded-md font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-2 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    {promptExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    )}
                    Instructions
                  </button>
                  {promptExpanded && (
                    <pre className="mt-2 max-h-56 overflow-y-auto whitespace-pre-wrap rounded-lg bg-sunken p-3 font-mono text-[12px] leading-[18px] text-ink-2">
                      {agent.system_prompt}
                    </pre>
                  )}
                </div>
              )}
            </div>
          ) : (
            <p className="text-[13px] text-ink-2">The agent’s details couldn’t be loaded.</p>
          )}
        </Card>
      </div>
    </PageBody>
  );
}
