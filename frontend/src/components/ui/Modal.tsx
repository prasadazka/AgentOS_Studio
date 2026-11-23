"use client";

import { useEffect, useRef } from "react";

/**
 * Centred dialog on the brand's blurred wash, traced from the Figma export:
 * 730px wide, 12px radius, shadow/md, a titled header over a hairline rule.
 *
 * Rendered fixed over the whole viewport (nav included) so the backdrop blur
 * has something to blur, matching the mockup's full-frame treatment.
 */
export default function Modal({
  title,
  onClose,
  footer,
  children,
}: {
  title: string;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(237,238,249,0.2)] p-4 backdrop-blur-[25px]"
      onMouseDown={(e) => {
        // Only a click on the backdrop itself closes the dialog.
        if (!cardRef.current?.contains(e.target as Node)) onClose();
      }}
    >
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex max-h-full w-[730px] max-w-full flex-col overflow-hidden rounded-xl border border-[#EEF2F6] bg-white px-[21px] pb-[26px] pt-[21px] shadow-[0_2px_4px_-2px_rgba(0,0,0,0.04),0_4px_12px_rgba(0,0,0,0.06)]"
      >
        <h2 className="text-[24px] font-bold leading-7 text-gray-900">
          {title}
        </h2>

        <div className="mt-4 border-t border-[#EEF2F6]" />

        <div className="min-h-0 flex-1 overflow-y-auto pt-5">{children}</div>

        {footer && (
          <div className="flex items-center justify-end gap-3 pt-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
