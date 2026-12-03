type IconProps = { size?: number };

const common = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export function CalendarIcon({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" {...common}>
      <rect x="1.5" y="2.5" width="11" height="10" rx="2" />
      <path d="M1.5 5.5h11M4.5 1v3M9.5 1v3" />
      <path d="M8.3 8.2h.01M10.2 10.2h.01" strokeWidth="1.8" />
    </svg>
  );
}

export function ListIcon({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" {...common}>
      <path d="M12.5 7v3.5a2 2 0 01-2 2h-7a2 2 0 01-2-2v-7a2 2 0 012-2H8" />
      <path d="M4.8 6.8l2 2L12.5 3" />
    </svg>
  );
}

export function FolderIcon({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" aria-hidden="true">
      <path
        fill="currentColor"
        opacity="0.55"
        d="M1.5 2h3.2l1.3 1.4h4.5A1.5 1.5 0 0112 4.9V6H2.2L1 9.6V2.5A.5.5 0 011.5 2z"
      />
      <path
        fill="currentColor"
        d="M3 6.3h10.3a.6.6 0 01.57.78l-1.3 4.2a1.5 1.5 0 01-1.43 1.05H2.5a1.5 1.5 0 01-1.43-1.95l.9-2.8A1.5 1.5 0 013 6.3z"
      />
    </svg>
  );
}

export function CommentIcon({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" aria-hidden="true">
      <path
        fill="currentColor"
        d="M3 1h8a2 2 0 012 2v5.5a2 2 0 01-2 2H8.2L7 12.8 5.8 10.5H3a2 2 0 01-2-2V3a2 2 0 012-2z"
      />
      <path
        stroke="#fff"
        strokeWidth="1"
        strokeLinecap="round"
        d="M3.8 4h6.4M3.8 5.9h6.4M3.8 7.8h6.4"
      />
    </svg>
  );
}

export function SparkleIcon({
  size = 16,
  className,
}: IconProps & { className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M8 0C8.6 4.6 11.4 7.4 16 8C11.4 8.6 8.6 11.4 8 16C7.4 11.4 4.6 8.6 0 8C4.6 7.4 7.4 4.6 8 0Z" />
    </svg>
  );
}

export function TrashIcon({ size = 12 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
    </svg>
  );
}

export function PencilIcon({ size = 12 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
    </svg>
  );
}
