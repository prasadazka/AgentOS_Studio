"use client";

import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bot,
  Compass,
  FolderOpen,
  LayoutGrid,
  Plus,
  Search,
  Workflow,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import Dialog from "@/components/ui/Dialog";
import { api } from "@/lib/api";
import type { Agent, Project, Workflow as WorkflowType } from "@/types";

/** Open the search from anywhere: window.dispatchEvent(new Event(OPEN_SEARCH_EVENT)). */
export const OPEN_SEARCH_EVENT = "sydiqa:open-search";

interface Item {
  id: string;
  group: "Go to" | "Agents" | "Workflows" | "Projects";
  label: string;
  sub?: string;
  href: string;
  icon: LucideIcon;
}

const PAGES: Item[] = [
  { id: "p-dash", group: "Go to", label: "Dashboard", href: "/dashboard", icon: LayoutGrid },
  { id: "p-proj", group: "Go to", label: "Projects", href: "/projects", icon: FolderOpen },
  { id: "p-agents", group: "Go to", label: "Agents", href: "/agents", icon: Bot },
  { id: "p-wf", group: "Go to", label: "Workflows", href: "/workflows", icon: Workflow },
  { id: "p-tools", group: "Go to", label: "Tools", href: "/tools", icon: Wrench },
  { id: "p-map", group: "Go to", label: "Map", href: "/map", icon: Compass },
  { id: "n-proj", group: "Go to", label: "New project", href: "/projects/new", icon: Plus },
  { id: "n-wf", group: "Go to", label: "New workflow", href: "/workflows/new", icon: Plus },
  { id: "n-agent", group: "Go to", label: "Create an agent", href: "/agents/new", icon: Plus },
];

/**
 * Search across agents, workflows and projects, and jump to any page.
 * Opens with Ctrl+K (Cmd+K on a Mac) or the search button in the top bar.
 */
export default function CommandPalette() {
  const router = useRouter();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [data, setData] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);

  const show = useCallback(() => {
    setQuery("");
    setActive(0);
    setOpen(true);
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show();
      }
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SEARCH_EVENT, show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_SEARCH_EVENT, show);
    };
  }, [show]);

  // Fresh lists each time it opens.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    Promise.allSettled([
      api<{ agents: Agent[] }>("/api/agents"),
      api<{ workflows: WorkflowType[] }>("/api/workflows"),
      api<{ projects: Project[] }>("/api/projects"),
    ]).then(([a, w, p]) => {
      if (cancelled) return;
      const items: Item[] = [];
      if (a.status === "fulfilled")
        a.value.agents.forEach((ag) =>
          items.push({ id: `a-${ag.is_default ? "d" : "u"}-${ag.name}`, group: "Agents", label: ag.name, sub: ag.model, href: `/agents/${ag.name}`, icon: Bot })
        );
      if (w.status === "fulfilled")
        w.value.workflows.forEach((wf) =>
          items.push({ id: `w-${wf.id}`, group: "Workflows", label: wf.name, sub: wf.description, href: `/workflows/${wf.id}`, icon: Workflow })
        );
      if (p.status === "fulfilled")
        p.value.projects.forEach((pr) =>
          items.push({ id: `pr-${pr.id}`, group: "Projects", label: pr.name, sub: pr.description, href: `/projects/${pr.id}`, icon: FolderOpen })
        );
      setData(items);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (i: Item) => !q || i.label.toLowerCase().includes(q) || (i.sub ?? "").toLowerCase().includes(q);
    const pages = PAGES.filter(match);
    const groups: Item["group"][] = ["Agents", "Workflows", "Projects"];
    const found = groups.flatMap((g) => data.filter((i) => i.group === g && match(i)).slice(0, q ? 8 : 4));
    return [...(q ? found : []), ...pages, ...(q ? [] : found)];
  }, [query, data]);

  useEffect(() => setActive(0), [query]);

  function go(item: Item | undefined) {
    if (!item) return;
    setOpen(false);
    router.push(item.href);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[active]);
    }
  }

  let lastGroup = "";

  return (
    <Dialog open={open} onClose={() => setOpen(false)} title="Search" size="md">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" strokeWidth={1.5} aria-hidden="true" />
        <input
          data-autofocus=""
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={results[active] ? `${listId}-${results[active].id}` : undefined}
          aria-label="Search agents, workflows, projects and pages"
          placeholder="Search agents, workflows, projects…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          className="h-11 w-full rounded-lg border border-rule-2 bg-surface pl-9 pr-3 text-[15px] text-ink outline-none placeholder:text-mute focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        />
      </div>

      <ul id={listId} role="listbox" aria-label="Results" className="mt-3 max-h-[52vh] overflow-y-auto">
        {results.length === 0 ? (
          <li className="px-2 py-6 text-center text-[14px] text-ink-2" role="presentation">
            {loading ? "Searching…" : `Nothing matches “${query}”.`}
          </li>
        ) : (
          results.map((item, i) => {
            const header = item.group !== lastGroup ? item.group : null;
            lastGroup = item.group;
            const Icon = item.icon;
            return (
              <li key={item.id} role="presentation">
                {header && (
                  <p className="px-2 pb-1 pt-3 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-mute" aria-hidden="true">
                    {header}
                  </p>
                )}
                <div
                  id={`${listId}-${item.id}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onClick={() => go(item)}
                  className={`flex min-h-10 cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 ${
                    i === active ? "bg-sunken" : ""
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0 text-ink-2" strokeWidth={1.5} aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] text-ink">{item.label}</span>
                    {item.sub && <span className="block truncate text-[12px] text-mute">{item.sub}</span>}
                  </span>
                  {i === active && <ArrowRight className="h-4 w-4 shrink-0 text-mute" strokeWidth={1.5} aria-hidden="true" />}
                </div>
              </li>
            );
          })
        )}
      </ul>
      <p className="mt-3 font-mono text-[11px] text-mute">↑ ↓ to move · Enter to open · Esc to close</p>
    </Dialog>
  );
}
