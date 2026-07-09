import { ExternalLink } from "lucide-react";
import StampBadge from "./StampBadge";
import { truncateHash, formatTimestamp } from "../utils/format";

export default function VoteReceipt({ candidateName, txHash, blockNumber, timestamp }) {
  return (
    <div className="animate-stamp-in max-w-md w-full mx-auto bg-paper-raised border border-paper-line rounded-md shadow-sm">
      <div className="px-6 pt-6 pb-4 text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
          Official Vote Receipt
        </p>
        <h3 className="font-display text-xl font-semibold mt-1">Vote Recorded</h3>
      </div>

      <div className="relative px-2">
        <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-paper" />
        <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-paper" />
        <div className="border-t-2 border-dashed border-paper-line" />
      </div>

      <div className="px-6 py-6 flex flex-col items-center gap-4">
        <StampBadge label="Verified" tone="verified" size="lg" />
        <p className="text-center text-ink">
          Your vote for <span className="font-semibold">{candidateName}</span> was recorded
          on-chain and cannot be altered.
        </p>
        <dl className="w-full font-mono text-xs text-ink-muted space-y-2 tabular">
          <div className="flex justify-between gap-3">
            <dt className="shrink-0">Tx hash</dt>
            <dd className="truncate">
              <a
                href={`https://sepolia.etherscan.io/tx/${txHash}`}
                target="_blank"
                rel="noreferrer"
                className="text-stamp hover:underline inline-flex items-center gap-1"
              >
                {truncateHash(txHash)} <ExternalLink size={11} />
              </a>
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt>Block</dt>
            <dd>#{blockNumber}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt>Timestamp</dt>
            <dd>{formatTimestamp(timestamp)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
