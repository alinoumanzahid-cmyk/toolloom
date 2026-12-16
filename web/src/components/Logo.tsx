/** Woven threads: the "loom" in ToolLoom. */
export function Logo() {
  return (
    <svg className="logo-mark" viewBox="0 0 64 64" aria-hidden="true">
      <rect x="2" y="2" width="60" height="60" rx="14" fill="#0b0f14" stroke="#2dd4bf" strokeWidth="3" />
      <g stroke="#2dd4bf" strokeWidth="6" strokeLinecap="round">
        <path d="M24 15v10M24 39v10M40 15v26M40 55v-4" />
        <path d="M15 24h18M47 24h2M15 40h2M31 40h18" opacity="0.65" />
      </g>
    </svg>
  );
}
