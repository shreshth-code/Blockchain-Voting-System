import { entryNumber } from "../utils/format";

export default function CandidateEntry({
  candidate,
  totalVotes,
  onVote,
  voting = false,
  disabled = false,
  isSelected = false,
}) {
  const showResults = typeof totalVotes === "number";
  const pct = showResults && totalVotes > 0 ? (Number(candidate.voteCount) / totalVotes) * 100 : 0;

  return (
    <div className="border-b border-paper-line last:border-b-0 py-4 flex items-start gap-4">
      <div className="font-mono text-xs text-ink-faint pt-1.5 shrink-0 w-16 tabular">
        No. {entryNumber(candidate.id)}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-3 flex-wrap">
          <h3 className="font-display text-lg font-semibold text-ink">{candidate.name}</h3>
          {showResults && (
            <span className="font-mono text-sm text-ink-muted tabular shrink-0">
              {candidate.voteCount.toString()} votes &middot; {pct.toFixed(1)}%
            </span>
          )}
        </div>

        {candidate.description && (
          <p className="text-sm text-ink-muted mt-0.5">{candidate.description}</p>
        )}

        {showResults && (
          <div className="mt-2.5 h-2 rounded-full bg-paper overflow-hidden">
            <div
              className="h-full bg-stamp rounded-full transition-all duration-700 ease-out"
              style={{ width: `${pct}%` }}
            />
          </div>
        )}

        {onVote && (
          <button
            onClick={() => onVote(candidate.id)}
            disabled={disabled || voting}
            className={`mt-3 inline-flex items-center gap-2 rounded-sm border-2 px-4 py-1.5 font-mono text-sm uppercase tracking-wide transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
              isSelected
                ? "bg-stamp border-stamp text-paper-raised"
                : "border-ink text-ink hover:bg-ink hover:text-paper-raised"
            }`}
          >
            {voting && isSelected ? "Confirming..." : "Cast vote"}
          </button>
        )}
      </div>
    </div>
  );
}
