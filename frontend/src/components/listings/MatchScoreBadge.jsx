export const MatchScoreBadge = ({ score, size = "md" }) => {
  if (score === undefined || score === null) return null;
  const sizeClasses = size === "sm" ? "h-8 w-8 text-[10px]" : "h-9 w-9 text-xs";
  return (
    <div
      data-testid="ai-match-score-badge"
      className={`inline-flex ${sizeClasses} items-center justify-center rounded-full bg-[var(--trust-green-soft)] text-[#166534] ring-1 ring-[rgba(34,197,94,0.25)] font-semibold shadow-sm`}
      title="AI Match Score"
    >
      {Math.round(score)}%
    </div>
  );
};
