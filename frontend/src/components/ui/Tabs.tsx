"use client";

import { useId, useRef, useState } from "react";
import s from "./ui.module.css";

export interface TabItem {
  id: string;
  label: string;
  count?: number;
  disabled?: boolean;
  content: React.ReactNode;
}

/**
 * Tabs with the ARIA tab pattern: arrow keys move between tabs, Home and End
 * jump to the ends. Controlled with `value`/`onChange`, or left to manage itself.
 */
export default function Tabs({
  label,
  items,
  value,
  onChange,
  className,
}: {
  /** Accessible name for the tab list. */
  label: string;
  items: TabItem[];
  value?: string;
  onChange?: (id: string) => void;
  className?: string;
}) {
  const base = useId();
  const [own, setOwn] = useState(items.find((t) => !t.disabled)?.id ?? items[0]?.id);
  const current = value ?? own;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function select(id: string) {
    if (value === undefined) setOwn(id);
    onChange?.(id);
  }

  function onKeyDown(e: React.KeyboardEvent, index: number) {
    const enabled = items.map((t, i) => (t.disabled ? -1 : i)).filter((i) => i >= 0);
    const pos = enabled.indexOf(index);
    let next: number | undefined;
    if (e.key === "ArrowRight") next = enabled[(pos + 1) % enabled.length];
    if (e.key === "ArrowLeft") next = enabled[(pos - 1 + enabled.length) % enabled.length];
    if (e.key === "Home") next = enabled[0];
    if (e.key === "End") next = enabled[enabled.length - 1];
    if (next === undefined) return;
    e.preventDefault();
    refs.current[next]?.focus();
    select(items[next].id);
  }

  return (
    <div className={className}>
      <div role="tablist" aria-label={label} className={s.tablist}>
        {items.map((t, i) => {
          const selected = t.id === current;
          return (
            <button
              key={t.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${base}-tab-${t.id}`}
              aria-selected={selected}
              aria-controls={`${base}-panel-${t.id}`}
              tabIndex={selected ? 0 : -1}
              disabled={t.disabled}
              className={s.tab}
              onClick={() => select(t.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              {t.label}
              {t.count !== undefined && <span className={s.badge}>{t.count}</span>}
            </button>
          );
        })}
      </div>
      {items.map((t) =>
        t.id === current ? (
          <div
            key={t.id}
            role="tabpanel"
            id={`${base}-panel-${t.id}`}
            aria-labelledby={`${base}-tab-${t.id}`}
            tabIndex={0}
            className={s.tabpanel}
          >
            {t.content}
          </div>
        ) : null
      )}
    </div>
  );
}
