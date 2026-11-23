/**
 * The login visual panel's backdrop: the 3-stop brand gradient plus the two
 * rotated light streaks, lifted verbatim from the Figma export.
 *
 * Drawn as an SVG with `preserveAspectRatio="xMidYMid slice"` so it behaves
 * like a background-cover image — the streak angles stay true at any panel size.
 */
export default function BrandPanelBackdrop({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 760 1080"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="agentos-panel-base"
          x1="0"
          y1="0"
          x2="760"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#2D264B" />
          <stop offset="0.5" stopColor="#1C2FBA" />
          <stop offset="1" stopColor="#9292FA" />
        </linearGradient>
        <linearGradient
          id="agentos-panel-streak-a"
          x1="1286.51"
          y1="909.323"
          x2="2003.93"
          y2="901.08"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#D9D9D9" stopOpacity="0" />
          <stop offset="1" stopColor="#5861DA" />
        </linearGradient>
        <linearGradient
          id="agentos-panel-streak-b"
          x1="71.6072"
          y1="472.61"
          x2="789.024"
          y2="464.368"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#2B2651" stopOpacity="0" />
          <stop offset="1" stopColor="#1C2FBA" />
        </linearGradient>
        <clipPath id="agentos-panel-clip">
          <rect width="760" height="1080" />
        </clipPath>
      </defs>
      <g clipPath="url(#agentos-panel-clip)">
        <rect width="760" height="1080" fill="url(#agentos-panel-base)" />
        <rect
          x="1062.9"
          y="856.385"
          width="940.987"
          height="83"
          transform="rotate(-126.893 1062.9 856.385)"
          fill="url(#agentos-panel-streak-a)"
        />
        <rect
          x="-152"
          y="419.672"
          width="940.987"
          height="83"
          transform="rotate(-32.565 -152 419.672)"
          fill="url(#agentos-panel-streak-b)"
        />
      </g>
    </svg>
  );
}
