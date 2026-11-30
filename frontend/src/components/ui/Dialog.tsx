"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import Button from "./Button";
import s from "./ui.module.css";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function focusables(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement
  );
}

export interface DialogProps {
  open?: boolean;
  onClose: () => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  /** Actions, bottom right. Put the main action last. */
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  /** "drawer" slides in from the right edge. */
  kind?: "dialog" | "drawer";
  /** Render in place, without the overlay behaviour (for the design-system page). */
  preview?: boolean;
  /** Close when the backdrop is clicked. Default true. */
  dismissible?: boolean;
}

/**
 * A modal dialog or drawer: focus moves in and is trapped, Escape closes,
 * focus returns to where it was, and the page behind doesn't scroll.
 * Mark the element to focus first with `data-autofocus`.
 */
export default function Dialog({
  open = true,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  kind = "dialog",
  preview,
  dismissible = true,
}: DialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const titleId = useId();
  const descId = useId();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open || preview || !mounted) return;
    const panel = panelRef.current;
    if (!panel) return;
    const before = document.activeElement as HTMLElement | null;

    const first =
      panel.querySelector<HTMLElement>("[data-autofocus]") ??
      focusables(panel).find((el) => !el.hasAttribute("data-dialog-close")) ??
      panel;
    first.focus({ preventScroll: true });

    function onKeyDown(e: KeyboardEvent) {
      if (!panel) return;
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables(panel);
      if (items.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === firstItem || active === panel)) {
        e.preventDefault();
        lastItem.focus();
      } else if (!e.shiftKey && active === lastItem) {
        e.preventDefault();
        firstItem.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflow;
      if (before && document.contains(before)) before.focus({ preventScroll: true });
    };
  }, [open, preview, mounted]);

  if (!open) return null;

  const drawer = kind === "drawer";
  const sizeCls = size === "sm" ? s.dSm : size === "lg" ? s.dLg : "";
  const node = (
    <div
      className={`${s.overlay} ${drawer ? s.drawerOverlay : ""} ${preview ? s.static : ""}`}
      onMouseDown={(e) => {
        if (!preview && dismissible && e.target === e.currentTarget) onCloseRef.current();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal={preview ? undefined : true}
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={`${s.dialog} ${drawer ? s.drawer : sizeCls}`}
      >
        <div className={s.dHead}>
          <div className="min-w-0">
            <h2 id={titleId} className={s.dTitle}>
              {title}
            </h2>
            {description && (
              <p id={descId} className={s.dDesc}>
                {description}
              </p>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            aria-label="Close"
            data-dialog-close=""
            onClick={() => onCloseRef.current()}
            icon={<X strokeWidth={1.5} />}
          />
        </div>
        {children !== undefined && <div className={s.dBody}>{children}</div>}
        {footer && <div className={s.dFoot}>{footer}</div>}
      </div>
    </div>
  );

  if (preview) return node;
  if (!mounted) return null;
  return createPortal(node, document.body);
}
