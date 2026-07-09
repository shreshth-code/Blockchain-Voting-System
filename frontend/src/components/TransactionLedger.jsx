import { useCallback, useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { useWeb3 } from "../context/Web3Context";
import { truncateAddress, truncateHash, formatTimestamp, entryNumber } from "../utils/format";

export default function TransactionLedger({ candidates = [] }) {
  const { readContract, deployedBlock } = useWeb3();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const candidateName = useCallback(
    (id) => candidates.find((c) => Number(c.id) === Number(id))?.name || `Candidate #${id}`,
    [candidates]
  );

  const loadEvents = useCallback(async () => {
    if (!readContract) return;
    try {
      const filter = readContract.filters.VoteCast();
      const logs = await readContract.queryFilter(filter, deployedBlock, "latest");
      const parsed = logs
        .slice()
        .reverse()
        .map((log, i) => ({
          key: `${log.transactionHash}-${log.index}`,
          entry: logs.length - i,
          voter: log.args.voter,
          candidateId: log.args.candidateId,
          timestamp: log.args.timestamp,
          txHash: log.transactionHash,
          blockNumber: log.blockNumber,
        }));
      setEvents(parsed);
    } catch (err) {
      console.error("Failed to read the vote ledger:", err);
    } finally {
      setLoading(false);
    }
  }, [readContract, deployedBlock]);

  useEffect(() => {
    loadEvents();
    if (!readContract) return undefined;
    const filter = readContract.filters.VoteCast();
    const handler = () => loadEvents();
    readContract.on(filter, handler);
    return () => {
      readContract.off(filter, handler);
    };
  }, [readContract, loadEvents]);

  if (loading) {
    return <p className="font-mono text-sm text-ink-muted py-4">Reading the chain...</p>;
  }

  if (events.length === 0) {
    return (
      <p className="text-sm text-ink-muted py-4">
        No votes recorded yet. Every cast vote will appear here the moment it's confirmed.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-paper-line">
      {events.map((e) => (
        <li key={e.key} className="py-3 flex items-center gap-3 text-sm">
          <span className="font-mono text-xs text-ink-faint w-16 shrink-0 tabular">
            No. {entryNumber(e.entry)}
          </span>
          <span className="flex-1 min-w-0 truncate">
            <span className="font-mono text-ink-muted">{truncateAddress(e.voter)}</span>
            <span className="text-ink-faint"> voted for </span>
            <span className="font-medium text-ink">{candidateName(e.candidateId)}</span>
          </span>
          <span className="font-mono text-xs text-ink-faint shrink-0 hidden sm:inline tabular">
            {formatTimestamp(e.timestamp)}
          </span>
          <a
            href={`https://sepolia.etherscan.io/tx/${e.txHash}`}
            target="_blank"
            rel="noreferrer"
            className="font-mono text-xs text-stamp hover:underline shrink-0 inline-flex items-center gap-1"
          >
            {truncateHash(e.txHash, 4)} <ExternalLink size={10} />
          </a>
        </li>
      ))}
    </ul>
  );
}
