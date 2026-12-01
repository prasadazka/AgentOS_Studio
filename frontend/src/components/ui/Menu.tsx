"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import s from "./ui.module.css";

function enabledItems(list: HTMLElement | null): HTMLElement[] {
  return Array.from(
    list?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? []
  );
}

export interface MenuItem {
  label: string;
  icon?: React.ReactNode;
  onSelect?: () => void;
  href?: string;
  danger?: boolean;
  disabled?: boolean;
}

/**
 * A button that opens a list of actions. Arrow keys move, Home and End jump,
 * Escape closes and returns focus to the button; a click outside closes it.
 */
export default function Menu({
  trigger,
  triggerLabel,
  items,
  header,
  align = "end",
  triggerClassName,
}: {
  /** What the button shows. */
  trigger: React.ReactNode;
  /** Accessible name for the button when its content isn't text. */
  triggerLabel?: string;
  items: (MenuItem | "separator")[];
  /** Non-interactive content at the top, e.g. who is signed in. */
  header?: React.ReactNode;
  align?: "start" | "end";
  triggerClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const itemEls = () => enabledItems(listRef.current);

  useEffect(() => {
    if (!open) return;
    enabledItems(listRef.current)[0]?.focus();
    function onDown(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  function close(refocus = true) {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  }

  function onListKey(e: React.KeyboardEvent) {
    const els = itemEls();
    const i = els.indexOf(document.activeElement as HTMLElement);
    let to: number | undefined;
    if (e.key === "ArrowDown") to = (i + 1) % els.length;
    if (e.key === "ArrowUp") to = (i - 1 + els.length) % els.length;
    if (e.key === "Home") to = 0;
    if (e.key === "End") to = els.length - 1;
    if (to !== undefined) {
      e.preventDefault();
      els[to]?.focus();
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
    if (e.key === "Tab") close(false);
  }

  return (
    <div ref={wrapRef} className={s.menuWrap}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={triggerLabel}
        className={triggerClassName}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        {trigger}
      </button>

      {open && (
        <div
          ref={listRef}
          id={menuId}
          role="menu"
          className={`${s.menu} ${align === "start" ? s.menuStart : ""}`}
          onKeyDown={onListKey}
        >
          {header && <div className={s.menuHeader}>{header}</div>}
          {items.map((item, i) => {
            if (item === "separator") return <hr key={`sep-${i}`} className={s.menuSep} />;
            const cls = `${s.menuItem} ${item.danger ? s.menuDanger : ""}`;
            const content = (
              <>
                {item.icon}
                {item.label}
              </>
            );
            if (item.href && !item.disabled) {
              return (
                <Link
                  key={item.label}
                  role="menuitem"
                  tabIndex={-1}
                  href={item.href}
                  className={cls}
                  onClick={() => close(false)}
                >
                  {content}
                </Link>
              );
            }
            return (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                tabIndex={-1}
                aria-disabled={item.disabled || undefined}
                className={cls}
                onClick={() => {
                  if (item.disabled) return;
                  close(false);
                  item.onSelect?.();
                }}
              >
                {content}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
