"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import CategoryPill, { prettyCategory } from "@/components/tools/CategoryPill";
import { api } from "@/lib/api";
import type { Tool } from "@/types";

/** The mockup's table is exactly 15 rows tall. */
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

  useEffect(() => {
    async function load() {
      try {
        const [toolsData, catsData] = await Promise.all([
          api<{ tools: Tool[] }>("/api/tools"),
          api<{ categories: string[] }>("/api/tools/categories"),
        ]);
        setTools(toolsData.tools);
        setCategories(catsData.categories);
      } catch (e) {
        console.error("Failed to load tools:", e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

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
    <div className="min-h-full bg-white px-[30px] py-8">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="flex items-center gap-4 text-[40px] font-semibold leading-[50px] text-gray-900">
          <SlidersHorizontal className="h-10 w-10" strokeWidth={1.8} />
          Tools
        </h1>
      </div>

      {/* Controls */}
      <div className="mt-6 flex flex-wrap items-center justify-end gap-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search tools..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 w-[260px] rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm text-gray-900 outline-none transition-colors placeholder:text-[#A5A6B5] focus:border-primary-600 focus:ring-4 focus:ring-primary-600/10"
          />
        </div>

        <div className="relative">
          <select
            value={activeCategory}
            onChange={(e) => setActiveCategory(e.target.value)}
            aria-label="Filter by category"
            className="h-11 w-[280px] cursor-pointer appearance-none rounded-lg border border-gray-200 bg-white pl-4 pr-10 text-sm text-gray-900 outline-none transition-colors focus:border-primary-600 focus:ring-4 focus:ring-primary-600/10"
          >
            <option value="all">Choose a category to filter tools</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {prettyCategory(cat)} (
                {tools.filter((t) => t.category === cat).length})
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-700" />
        </div>
      </div>

      {/* Table */}
      <div className="mt-4 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_-8px_rgba(0,0,0,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] table-fixed border-collapse">
            <colgroup>
              <col className="w-[420px]" />
              <col className="w-[320px]" />
              <col />
            </colgroup>
            <thead>
              <tr className="h-12 border-b border-gray-200 bg-[#F0F1F8] text-left">
                <th className="px-5 text-[16px] font-semibold leading-5 text-gray-700">
                  Tool Name
                </th>
                <th className="px-5 text-[16px] font-semibold leading-5 text-gray-700">
                  Category
                </th>
                <th className="px-5 text-[16px] font-semibold leading-5 text-gray-700">
                  Description
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: PAGE_SIZE }, (_, i) => (
                  <tr key={i} className="h-12 border-b border-gray-100">
                    <td className="px-5" colSpan={3}>
                      <div className="h-3 w-full animate-pulse rounded bg-gray-100" />
                    </td>
                  </tr>
                ))
              ) : visible.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-5 py-16 text-center text-sm text-gray-500"
                  >
                    No tools match your filters.
                  </td>
                </tr>
              ) : (
                visible.map((tool, i) => (
                  <tr
                    key={tool.name}
                    className={`h-12 border-b border-gray-100 transition-colors hover:bg-primary-50/60 ${
                      i % 2 === 1 ? "bg-[#F8F9FB]" : "bg-white"
                    }`}
                  >
                    <td className="truncate px-5 text-[14px] leading-[18px] text-gray-900">
                      {tool.name}
                    </td>
                    <td className="px-5">
                      <CategoryPill category={tool.category} />
                    </td>
                    <td className="truncate px-5 text-[14px] leading-[18px] text-gray-500">
                      {tool.description}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-gray-700">
          {filtered.length === 0
            ? "No tools"
            : `Showing ${start + 1}-${Math.min(
                start + PAGE_SIZE,
                filtered.length
              )} of ${filtered.length} tools`}
        </p>

        {totalPages > 1 && (
          <nav aria-label="Pagination" className="flex items-center gap-2">
            <PageButton
              disabled={safePage === 1}
              onClick={() => setPage(safePage - 1)}
              label="Previous page"
            >
              <ArrowLeft className="h-4 w-4" />
            </PageButton>

            {pageRange(safePage, totalPages).map((p, i) =>
              p === "…" ? (
                <span
                  key={`gap-${i}`}
                  className="flex h-9 w-9 items-center justify-center text-sm text-gray-500"
                >
                  …
                </span>
              ) : (
                <PageButton
                  key={p}
                  active={p === safePage}
                  onClick={() => setPage(p)}
                  label={`Page ${p}`}
                >
                  {p}
                </PageButton>
              )
            )}

            <PageButton
              disabled={safePage === totalPages}
              onClick={() => setPage(safePage + 1)}
              label="Next page"
            >
              <ArrowRight className="h-4 w-4" />
            </PageButton>
          </nav>
        )}
      </div>
    </div>
  );
}

function PageButton({
  children,
  onClick,
  active = false,
  disabled = false,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={`flex h-9 w-9 items-center justify-center rounded-lg border text-sm font-semibold transition-colors ${
        active
          ? "border-primary-600 bg-primary-600 text-white"
          : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
      } disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white`}
    >
      {children}
    </button>
  );
}
