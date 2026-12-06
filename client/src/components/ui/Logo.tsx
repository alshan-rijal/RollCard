export function Logo({ onDark = false }: { onDark?: boolean }) {
  const bg = onDark ? "#FACC15" : "#111111";
  const fg = onDark ? "#111111" : "#FACC15";
  return (
    <span className="inline-flex items-center gap-2.5 text-xl font-extrabold">
      <svg width="30" height="30" viewBox="0 0 34 34" aria-hidden="true">
        <rect width="34" height="34" rx="9" fill={bg} />
        <rect x="9" y="7" width="16" height="20" rx="3" fill="none" stroke={fg} strokeWidth="2" />
        <circle cx="17" cy="15" r="2.5" fill={fg} />
        <rect x="12.5" y="21" width="9" height="2" rx="1" fill={fg} />
      </svg>
      RollCard
    </span>
  );
}
