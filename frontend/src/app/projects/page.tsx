"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Search, Target } from "lucide-react";
import ProjectCard from "@/components/projects/ProjectCard";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { api } from "@/lib/api";
import type { Project } from "@/types";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    try {
      const data = await api<{ projects: Project[] }>("/api/projects");
      setProjects(data.projects);
    } catch (e) {
      console.error("Failed to load projects:", e);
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
    } catch (e) {
      alert(`Failed to delete: ${e}`);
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
    <div className="min-h-full bg-white px-[30px] py-8">
      {/* Page header */}
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <h1 className="flex items-center gap-4 text-[40px] font-semibold leading-[50px] text-gray-900">
          <Target className="h-10 w-10" strokeWidth={1.8} />
          Projects
        </h1>

        <div className="flex items-center gap-4">
          {/* Not in the mockup, but kept so the list stays filterable. */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search projects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 w-72 rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-500 focus:border-primary-600 focus:ring-4 focus:ring-primary-600/10"
            />
          </div>
          <Link
            href="/projects/new"
            className="flex h-12 items-center justify-center gap-2 rounded-lg bg-primary-600 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-primary-700"
          >
            <Plus className="h-5 w-5" strokeWidth={2.4} />
            New Project
          </Link>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-x-[60px] gap-y-8 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-[211px] animate-pulse rounded-lg border border-[#EEF2F6] bg-white"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-12 text-center text-sm text-gray-500">
          {search
            ? "No projects match your search."
            : "No projects yet. Create one to get started."}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-[60px] gap-y-8 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Project"
        message={`Are you sure you want to delete "${deleteTarget?.name}" and all its files and chats? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
