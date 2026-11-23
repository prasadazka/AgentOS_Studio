"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

/**
 * Right-anchored drawer, traced from the Figma export: 480px wide, full height,
 * with a `-8px 0 30px rgba(0,0,0,0.15)` shadow. The title block sits above a
 * hairline rule, with a circular close button opposite.
 */
export default function Drawer({
  title,
  subtitle,
  onClose,
  footer,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-gray-900/10"
      onMouseDown={(e) => {
        if (!panelRef.current?.contains(e.target as Node)) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex h-full w-[480px] max-w-full flex-col bg-white shadow-[-8px_0_30px_rgba(0,0,0,0.15)]"
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-gray-200 px-7 py-6">
          <div className="min-w-0">
            <h2 className="truncate text-[24px] font-bold leading-7 text-gray-900">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 truncate text-[14px] leading-5 text-gray-500">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-300 text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-7 py-6">{children}</div>

        {footer && (
          <div className="flex shrink-0 items-center justify-end gap-3 border-t border-gray-200 px-7 py-5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
