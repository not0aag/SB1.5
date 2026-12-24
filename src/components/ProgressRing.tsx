export function ProgressRing({ value, label }: { value: number; label: string }) {
  const radius = 28;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (Math.max(0, Math.min(100, value)) / 100) * circ;
  return (
    <svg className="progress-ring" viewBox="0 0 72 72" role="img" aria-label={label}>
      <circle
        cx="36"
        cy="36"
        r={radius}
        fill="none"
        stroke="var(--line)"
        strokeWidth="8"
      />
      <circle
        cx="36"
        cy="36"
        r={radius}
        fill="none"
        stroke="var(--gold)"
        strokeWidth="8"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 36 36)"
      />
      <text
        x="36"
        y="40"
        textAnchor="middle"
        fontSize="14"
        fontWeight="800"
        fill="currentColor"
      >
        {value}%
      </text>
    </svg>
  );
}
