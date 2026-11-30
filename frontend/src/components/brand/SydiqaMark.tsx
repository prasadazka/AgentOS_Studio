import { BRAND } from "@/lib/brand";

/**
 * The Sydiqa mark: four steps of a workflow joined in a zigzag, drawn in
 * the current text colour (ink on paper, paper on dark). Tall, about 1:2.
 */
export function SydiqaMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="880 136.567 21.27 41.433"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M885.089 151.559L896.192 140.021C896.686 139.507 897.471 139.406 898.08 139.776C898.96 140.312 899.065 141.548 898.288 142.224L886.212 152.739C885.889 153.02 885.403 153.003 885.1 152.701C884.786 152.387 884.781 151.879 885.089 151.559Z" />
      <path d="M884.575 173.879L896.334 163.011C896.857 162.527 897.647 162.472 898.233 162.878C899.08 163.464 899.112 164.704 898.297 165.333L885.626 175.123C885.287 175.385 884.803 175.339 884.519 175.019C884.224 174.688 884.248 174.181 884.575 173.879Z" />
      <path
        d="M885.703 154.394L895.951 160.035C896.407 160.287 896.628 160.821 896.482 161.321C896.272 162.043 895.42 162.352 894.795 161.933L885.084 155.41C884.824 155.236 884.744 154.89 884.9 154.619C885.062 154.338 885.419 154.238 885.703 154.394Z"
        opacity="0.72"
      />
      <circle cx="896.867" cy="140.967" r="4.4" />
      <circle cx="884.217" cy="153.617" r="4.217" />
      <circle cx="896.866" cy="163.333" r="4.033" />
      <circle cx="884.4" cy="174.333" r="3.667" />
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
      className={`inline-flex items-center gap-[0.45em] font-medium leading-none tracking-[-0.02em] ${className ?? "text-[18px]"}`}
    >
      <SydiqaMark className="h-[1.3em] w-auto shrink-0" />
      {BRAND.name}
    </span>
  );
}
