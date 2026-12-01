"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import CategoryPill, { prettyCategory } from "@/components/tools/CategoryPill";
import Button from "@/components/ui/Button";
import {
  ErrorState,
  PageBody,
  PageHeader,
  Skeleton,
  Table,
  Td,
  Th,
  cellClass,
} from "@/components/ui/Display";
import { SearchInput, Select } from "@/components/ui/Field";
import { api } from "@/lib/api";
import type { Tool } from "@/types";

/** Rows per page. */
const PAGE_SIZE = 15;

/** 1-based page numbers with "…" gaps, e.g. [1,2,3,4,5,"…",18]. */
function pageRange(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages = new Set<number>([1, total, current]);
  for (let i = current - 1; i <= current + 1; i++) {
    if (i > 1 && i < total) pages.add(i);
  }
  // Keep the leading run the mockup shows when near the start.
  if (current <= 3) [2, 3, 4, 5].forEach((p) => p < total && pages.add(p));
  if (current >= total - 2)
    [total - 1, total - 2, total - 3, total - 4].forEach(
      (p) => p > 1 && pages.add(p)
    );

  const sorted = Array.from(pages).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  let prev = 0;
  for (const p of sorted) {
    if (prev && p - prev > 1) out.push("…");
    out.push(p);
    prev = p;
  }
  return out;
}

export default function ToolsPage() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    async function load() {
      setFailed(false);
      try {
        const [toolsData, catsData] = await Promise.all([
          api<{ tools: Tool[] }>("/api/tools"),
          api<{ categories: string[] }>("/api/tools/categories"),
        ]);
        setTools(toolsData.tools);
        setCategories(catsData.categories);
      } catch (e) {
        console.error("Failed to load tools:", e);
        setFailed(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [attempt]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tools.filter((t) => {
      const matchesCategory =
        activeCategory === "all" || t.category === activeCategory;
      const matchesSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [tools, activeCategory, search]);

  // Any filter change invalidates the current page.
  useEffect(() => setPage(1), [search, activeCategory]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);

  return (
    <PageBody>
      <PageHeader
        title="Tools"
        description="What agents can be allowed to do. Each agent uses only the tools you give it."
        actions={
          <>
            <SearchInput
              label="Search tools"
              placeholder="Search tools"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-60"
            />
            <div className="w-full sm:w-60">
            <Select
              value={activeCategory}
              onChange={(e) => setActiveCategory(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All categories ({tools.length})</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {prettyCategory(cat)} ({tools.filter((t) => t.category === cat).length})
                </option>
              ))}
            </Select>
            </div>
          </>
        }
      />

      {failed ? (
        <ErrorState
          title="Tools couldn’t load"
          action={
            <Button variant="secondary" onClick={() => { setLoading(true); setAttempt((n) => n + 1); }}>
              Try again
            </Button>
          }
        />
      ) : (
        <>
          <Table label="Tools" stack>
            <thead>
              <tr>
                <Th>Tool</Th>
                <Th>Category</Th>
                <Th className="w-full">Description</Th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }, (_, i) => (
                  <tr key={i}>
                    <Td><Skeleton width={150} /></Td>
                    <Td><Skeleton width={90} height={20} /></Td>
                    <Td className={cellClass.full}><Skeleton width="80%" /></Td>
                  </tr>
                ))
              ) : visible.length === 0 ? (
                <tr>
                  <Td colSpan={3} className={`${cellClass.full} !py-10 text-center text-ink-2`}>
                    No tools match these filters.
                  </Td>
                </tr>
              ) : (
                visible.map((tool) => (
                  <tr key={tool.name}>
                    <Td mono className="whitespace-nowrap">
                      {tool.name}
                    </Td>
                    <Td data-label="Category">
                      <CategoryPill category={tool.category} />
                    </Td>
                    <Td className={`${cellClass.full} text-ink-2 md:max-w-0`}>
                      <span className="block truncate max-md:whitespace-normal" title={tool.description}>
                        {tool.description}
                      </span>
                    </Td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <p className="font-mono text-[12px] leading-4 text-mute tabular" aria-live="polite">
              {filtered.length === 0
                ? "No tools"
                : `Showing ${start + 1}–${Math.min(start + PAGE_SIZE, filtered.length)} of ${filtered.length} tools`}
            </p>

            {totalPages > 1 && (
              <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1">
                <Button
                  variant="secondary"
                  size="sm"
                  iconOnly
                  disabled={safePage === 1}
                  onClick={() => setPage(safePage - 1)}
                  aria-label="Previous page"
                  icon={<ArrowLeft strokeWidth={1.5} />}
                />
                {pageRange(safePage, totalPages).map((p, i) =>
                  p === "…" ? (
                    <span key={`gap-${i}`} className="flex h-8 w-8 items-center justify-center font-mono text-[12px] text-mute">
                      …
                    </span>
                  ) : (
                    <Button
                      key={p}
                      variant={p === safePage ? "primary" : "ghost"}
                      size="sm"
                      iconOnly
                      onClick={() => setPage(p)}
                      aria-label={`Page ${p}`}
                      aria-current={p === safePage ? "page" : undefined}
                    >
                      {p}
                    </Button>
                  )
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  iconOnly
                  disabled={safePage === totalPages}
                  onClick={() => setPage(safePage + 1)}
                  aria-label="Next page"
                  icon={<ArrowRight strokeWidth={1.5} />}
                />
              </nav>
            )}
          </div>
        </>
      )}
    </PageBody>
  );
}
