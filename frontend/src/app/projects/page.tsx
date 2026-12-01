"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import ProjectCard from "@/components/projects/ProjectCard";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorState, PageBody, PageHeader, Skeleton } from "@/components/ui/Display";
import { SearchInput } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import type { Project } from "@/types";

export default function ProjectsPage() {
  const toast = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    setFailed(false);
    try {
      const data = await api<{ projects: Project[] }>("/api/projects");
      setProjects(data.projects);
    } catch (e) {
      console.error("Failed to load projects:", e);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  function handleDelete(id: string) {
    const p = projects.find((pr) => pr.id === id);
    if (p) setDeleteTarget(p);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await api(`/api/projects/${deleteTarget.id}`, { method: "DELETE" });
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast({ title: `${deleteTarget.name} deleted` });
    } catch (e) {
      toast({
        title: `${deleteTarget.name} couldn’t be deleted`,
        description: e instanceof Error ? e.message : String(e),
        tone: "error",
      });
    } finally {
      setDeleteTarget(null);
    }
  }

  const filtered = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageBody>
      <PageHeader
        title="Projects"
        description="Workspaces for your files. Ask questions about them in a chat with the project’s agent."
        actions={
          <>
            <SearchInput
              label="Search projects"
              placeholder="Search projects"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-64"
            />
            <Button href="/projects/new" icon={<Plus strokeWidth={1.5} />}>
              New project
            </Button>
          </>
        }
      />

      {failed ? (
        <ErrorState
          title="Projects couldn’t load"
          action={
            <Button variant="secondary" onClick={() => { setLoading(true); loadProjects(); }}>
              Try again
            </Button>
          }
        />
      ) : loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Loading projects">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex h-[208px] flex-col gap-3 rounded-xl border border-rule bg-surface p-5">
              <Skeleton width="50%" height={14} />
              <Skeleton width="30%" height={10} />
              <Skeleton width="90%" height={10} />
              <Skeleton width="70%" height={10} />
            </div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          action={
            <Button href="/projects/new" icon={<Plus strokeWidth={1.5} />}>
              New project
            </Button>
          }
        >
          A project holds files and the chats about them. Upload documents or data, then ask questions in plain English.
        </EmptyState>
      ) : filtered.length === 0 ? (
        <p className="rounded-xl border border-rule bg-surface px-5 py-10 text-center text-[14px] text-ink-2">
          No projects match “{search}”.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} onDelete={handleDelete} />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete this project?"
        message={`${deleteTarget?.name ?? "This project"} and all its files and chats will be deleted. This can’t be undone.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </PageBody>
  );
}
