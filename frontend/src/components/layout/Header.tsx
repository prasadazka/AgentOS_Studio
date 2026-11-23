"use client";

/**
 * Per-page title strip. Global search lives in the top nav now, so this no
 * longer carries its own search box.
 */
export default function Header({ title }: { title?: string }) {
  return (
    <header className="flex h-14 items-center border-b border-[var(--border-light)] bg-white px-6">
      <h1 className="text-lg font-semibold text-gray-900">
        {title || "Dashboard"}
      </h1>
    </header>
  );
}
