import { useEffect, useState } from "react";
import { ExternalLink, Landmark, Users, Vote as VoteIcon } from "lucide-react";
import { useWeb3 } from "../context/Web3Context";
import CandidateEntry from "../components/CandidateEntry";
import TransactionLedger from "../components/TransactionLedger";
import StampBadge from "../components/StampBadge";
import { truncateAddress, STATE_LABELS } from "../utils/format";

export default function Dashboard() {
  const { readContract, contractConfigured, contractAddress, adminAddress } = useWeb3();
  const [title, setTitle] = useState("");
  const [state, setState] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [voterCount, setVoterCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!readContract) return undefined;
    let cancelled = false;

    async function load() {
      try {
        const [t, s, c, tv, vc] = await Promise.all([
          readContract.electionTitle(),
          readContract.state(),
          readContract.getAllCandidates(),
          readContract.totalVotesCast(),
          readContract.getVoterCount(),
        ]);
        if (cancelled) return;
        setTitle(t);
        setState(Number(s));
        setCandidates(c);
        setTotalVotes(Number(tv));
        setVoterCount(Number(vc));
      } catch (err) {
        console.error("Failed to load election data:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    const interval = setInterval(load, 15000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [readContract]);

  if (!contractConfigured) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-20 text-center">
        <StampBadge label="Not deployed" tone="faint" size="lg" className="mx-auto mb-6" />
        <h2 className="font-display text-2xl font-semibold mb-2">No election deployed yet</h2>
        <p className="text-ink-muted">
          Run{" "}
          <code className="font-mono bg-paper border border-paper-line px-1.5 py-0.5 rounded text-sm">
            npm run deploy:sepolia
          </code>{" "}
          from the project root, then refresh this page.
        </p>
      </div>
    );
  }

  const turnout = voterCount > 0 ? (totalVotes / voterCount) * 100 : 0;

  return (
    <div className="max-w-5xl mx-auto px-5 py-10">
      <div className="grid md:grid-cols-2 gap-8">
        <section className="bg-paper-raised border border-paper-line rounded-md p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint mb-2">
            Entry No. 001 &middot; Election Record
          </p>
          <h1 className="font-display text-2xl font-bold mb-3">{title || "Loading..."}</h1>
          <StampBadge
            label={state !== null ? STATE_LABELS[state] : "..."}
            tone={state === 1 ? "verified" : state === 2 ? "faint" : "seal"}
            size="sm"
            className="mb-5"
          />
          <dl className="space-y-3 font-mono text-sm">
            <div className="flex justify-between gap-3 border-b border-paper-line pb-2.5">
              <dt className="text-ink-muted flex items-center gap-1.5">
                <Landmark size={14} /> Contract
              </dt>
              <dd className="truncate">
                <a
                  href={`https://sepolia.etherscan.io/address/${contractAddress}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-stamp hover:underline inline-flex items-center gap-1"
                >
                  {truncateAddress(contractAddress)} <ExternalLink size={11} />
                </a>
              </dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-paper-line pb-2.5">
              <dt className="text-ink-muted">Admin</dt>
              <dd className="truncate">{truncateAddress(adminAddress)}</dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-paper-line pb-2.5">
              <dt className="text-ink-muted flex items-center gap-1.5">
                <Users size={14} /> Registered voters
              </dt>
              <dd>{voterCount}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-muted flex items-center gap-1.5">
                <VoteIcon size={14} /> Turnout
              </dt>
              <dd>
                {totalVotes} votes &middot; {turnout.toFixed(1)}%
              </dd>
            </div>
          </dl>
        </section>

        <section className="bg-paper-raised border border-paper-line rounded-md p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint mb-2">
            Entry No. 002 &middot; Live Tally
          </p>
          <h2 className="font-display text-xl font-semibold mb-3">Results</h2>
          {loading && candidates.length === 0 ? (
            <p className="text-ink-muted text-sm">Reading the chain...</p>
          ) : candidates.length === 0 ? (
            <p className="text-ink-muted text-sm">No candidates added yet.</p>
          ) : (
            candidates.map((c) => (
              <CandidateEntry key={c.id.toString()} candidate={c} totalVotes={totalVotes} />
            ))
          )}
        </section>
      </div>

      <section className="mt-8 bg-paper-raised border border-paper-line rounded-md p-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint mb-2">
          Entry No. 003 &middot; Transaction Ledger
        </p>
        <h2 className="font-display text-xl font-semibold mb-1">Every vote, verifiable</h2>
        <p className="text-sm text-ink-muted mb-4">
          Each row is a real transaction on Sepolia. Click any hash to inspect it yourself on
          Etherscan &mdash; nothing here has to be taken on trust.
        </p>
        <TransactionLedger candidates={candidates} />
      </section>
    </div>
  );
}
