export function Mascot({ title = 'Diya, the academy lamp' }: { title?: string }) {
  return (
    <svg viewBox="0 0 180 180" role="img" aria-label={title} className="mascot">
      <ellipse cx="90" cy="158" rx="48" ry="10" fill="rgba(80,48,20,0.15)" />
      <path
        d="M48 118c0-28 18-50 42-50s42 22 42 50c0 18-18 30-42 30s-42-12-42-30z"
        fill="#c9922a"
      />
      <path d="M90 28c14 22 14 38 0 54-14-16-14-32 0-54z" fill="#f6efe4" />
      <path d="M90 40c8 14 8 24 0 34-8-10-8-20 0-34z" fill="#e07a2f" />
      <circle cx="74" cy="112" r="6" fill="#2b2118" />
      <circle cx="106" cy="112" r="6" fill="#2b2118" />
      <path
        d="M74 128c8 8 24 8 32 0"
        fill="none"
        stroke="#2b2118"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
