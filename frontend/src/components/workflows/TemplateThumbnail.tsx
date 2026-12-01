/**
 * A small sketch of a workflow on paper, used as the template card's
 * thumbnail. It shows "a run of steps", not the template's real shape.
 */
export default function TemplateThumbnail({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 120"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="tpl-dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.9" fill="rgba(14,15,18,0.14)" />
        </pattern>
      </defs>

      <rect width="420" height="120" fill="#F7F4E8" />
      <rect width="420" height="120" fill="url(#tpl-dots)" />

      <g stroke="rgba(14,15,18,0.3)" strokeWidth="1.2" fill="none">
        <path d="M86 60 H112" />
        <path d="M112 60 V36 H132" />
        <path d="M112 60 V84 H132" />
        <path d="M206 36 H226 V60 H246" />
        <path d="M206 84 H226 V60" />
        <path d="M318 60 H338" strokeDasharray="4 3" stroke="#E98A17" />
      </g>

      <g stroke="rgba(14,15,18,0.16)" strokeWidth="1">
        <rect x="26" y="47" width="60" height="26" rx="6" fill="#FFFFFF" />
        <rect x="132" y="23" width="74" height="26" rx="6" fill="#FFFFFF" />
        <rect x="132" y="71" width="74" height="26" rx="6" fill="#FFFFFF" />
        <rect x="246" y="47" width="72" height="26" rx="6" fill="#FFFFFF" />
        <rect x="338" y="47" width="58" height="26" rx="6" fill="#FFFFFF" />
      </g>
      <g>
        <rect x="31" y="52" width="16" height="16" rx="4" fill="#ECE7DA" />
        <rect x="137" y="28" width="16" height="16" rx="4" fill="#E6E3F4" />
        <rect x="137" y="76" width="16" height="16" rx="4" fill="#E3EEE6" />
        <rect x="251" y="52" width="16" height="16" rx="4" fill="#FBE7CC" />
        <rect x="343" y="52" width="16" height="16" rx="4" fill="#ECE7DA" />
      </g>
      <g fill="rgba(14,15,18,0.18)">
        <rect x="52" y="57" width="26" height="6" rx="3" />
        <rect x="158" y="33" width="38" height="6" rx="3" />
        <rect x="158" y="81" width="38" height="6" rx="3" />
        <rect x="272" y="57" width="38" height="6" rx="3" />
        <rect x="364" y="57" width="24" height="6" rx="3" />
      </g>
    </svg>
  );
}
