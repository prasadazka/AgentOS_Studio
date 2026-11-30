import { BRAND } from "@/lib/brand";

/** The Sydiqa mark: a sheet with its corner folded and a tick on it. */
export function SydiqaMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 22 22" fill="none" aria-hidden="true" className={className}>
      <path d="M5 2.5h8.5L18 7v12.5H5z" stroke="currentColor" strokeWidth="1.6" />
      <path d="M13.5 2.5V7H18" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M8.5 13.2l2.2 2.2 4-4.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * The mark followed by the name in Geist 500, tracking -0.02em.
 * Size follows the font size: pass a text size class (default 18px).
 */
export function SydiqaLogo({ className }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-[0.5em] font-medium leading-none tracking-[-0.02em] ${className ?? "text-[18px]"}`}
    >
      <SydiqaMark className="h-[1.15em] w-[1.15em] shrink-0" />
      {BRAND.name}
    </span>
  );
}
