/**
 * Decorative node-graph sketch on the brand gradient, used as the template
 * card's thumbnail. The mockup shows the same sketch on every card — it
 * illustrates "this is a node graph", it is not the template's real shape.
 */
export default function TemplateThumbnail({
  className,
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 420 140"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="tpl-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EDEEF9" />
          <stop offset="100%" stopColor="#B9BEEE" />
        </linearGradient>
      </defs>

      <rect width="420" height="140" fill="url(#tpl-bg)" />

      <g stroke="#8E95CF" strokeWidth="1" strokeDasharray="4 4" fill="none">
        <path d="M78 62 H108" />
        <path d="M108 62 V38 H128" />
        <path d="M108 62 V92 H128" />
        <path d="M212 38 H232 V62 H252" />
        <path d="M212 92 H232 V62" />
        <path d="M318 62 H338" />
      </g>

      <g fill="white">
        <rect x="26" y="50" width="52" height="24" rx="5" />
        <rect x="128" y="26" width="72" height="24" rx="5" />
        <rect x="128" y="80" width="72" height="24" rx="5" />
        <rect x="252" y="50" width="66" height="24" rx="5" />
        <rect x="338" y="50" width="56" height="24" rx="5" />
      </g>
    </svg>
  );
}
