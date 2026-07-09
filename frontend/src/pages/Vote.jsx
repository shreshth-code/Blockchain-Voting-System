import { useCallback, useEffect, useState } from "react";
import { Wallet, AlertTriangle, Lock } from "lucide-react";
import { useWeb3 } from "../context/Web3Context";
import CandidateEntry from "../components/CandidateEntry";
import VoteReceipt from "../components/VoteReceipt";

export default function Vote() {
  const {
    account,
    isCorrectNetwork,
    connectWallet,
    switchToSepolia,
    readContract,
    writeContract,
    contractConfigured,
    deployedBlock,
    error,
    setError,
  } = useWeb3();

  const [candidates, setCandidates] = useState([]);
  const [electionState, setElectionState] = useState(null);
  const [voterStatus, setVoterStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [receipt, setReceipt] = useState(null);

  const loadPastReceipt = useCallback(
    async (candidateId, candidateList) => {
      if (!readContract || !account) return;
      try {
        const filter = readContract.filters.VoteCast(account);
        const logs = await readContract.queryFilter(filter, deployedBlock, "latest");
        const log = logs[logs.length - 1];
        if (!log) return;
        const block = await log.getBlock();
        const candidate = candidateList.find((c) => Number(c.id) === Number(candidateId));
        setReceipt({
          candidateName: candidate?.name || `Candidate #${candidateId}`,
          txHash: log.transactionHash,
          blockNumber: log.blockNumber,
          timestamp: block.timestamp,
        });
      } catch (err) {
        console.error("Couldn't reconstruct past receipt:", err);
      }
    },
    [readContract, account, deployedBlock]
  );

  useEffect(() => {
    if (!readContract) return undefined;
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const [c, s] = await Promise.all([readContract.getAllCandidates(), readContract.state()]);
        if (cancelled) return;
        setCandidates(c);
        setElectionState(Number(s));

        if (account) {
          const status = await readContract.getVoterStatus(account);
          if (cancelled) return;
          const parsedStatus = {
            isWhitelisted: status.isWhitelisted,
            hasVoted: status.hasVoted,
            votedCandidateId: Number(status.votedCandidateId),
          };
          setVoterStatus(parsedStatus);
          if (parsedStatus.hasVoted) {
            loadPastReceipt(parsedStatus.votedCandidateId, c);
          }
        } else {
          setVoterStatus(null);
        }
      } catch (err) {
        console.error("Failed to load voting data:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [readContract, account, loadPastReceipt]);

  const handleVote = async (candidateId) => {
    if (!writeContract) return;
    setVoting(true);
    setSelectedId(candidateId);
    setError(null);
    try {
      const tx = await writeContract.vote(candidateId);
      const txReceipt = await tx.wait();
      const block = await txReceipt.getBlock();
      const candidate = candidates.find((c) => Number(c.id) === Number(candidateId));
      setReceipt({
        candidateName: candidate?.name || `Candidate #${candidateId}`,
        txHash: txReceipt.hash,
        blockNumber: txReceipt.blockNumber,
        timestamp: block.timestamp,
      });
      setVoterStatus({ isWhitelisted: true, hasVoted: true, votedCandidateId: candidateId });
    } catch (err) {
      setError(err?.info?.error?.message || err?.reason || err?.message || "The vote transaction failed");
    } finally {
      setVoting(false);
    }
  };

  if (!contractConfigured) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center text-ink-muted">
        No election has been deployed yet.
      </div>
    );
  }

  const ErrorBanner = error && (
    <div className="max-w-md mx-auto mb-6 border-2 border-stamp bg-stamp-light text-stamp px-4 py-3 rounded-sm text-sm flex items-start gap-2">
      <AlertTriangle size={16} className="shrink-0 mt-0.5" />
      <span>{error}</span>
    </div>
  );

  if (!account) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center">
        {ErrorBanner}
        <h2 className="font-display text-2xl font-semibold mb-3">Connect to vote</h2>
        <p className="text-ink-muted mb-6">
          Connect the wallet address the election admin whitelisted for you.
        </p>
        <button
          onClick={connectWallet}
          className="inline-flex items-center gap-2 rounded-sm border-2 border-ink px-5 py-2.5 font-mono text-sm uppercase tracking-wide hover:bg-ink hover:text-paper-raised transition-colors"
        >
          <Wallet size={15} /> Connect wallet
        </button>
      </div>
    );
  }

  if (!isCorrectNetwork) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center">
        {ErrorBanner}
        <h2 className="font-display text-2xl font-semibold mb-3">Wrong network</h2>
        <p className="text-ink-muted mb-6">This election lives on the Sepolia testnet.</p>
        <button
          onClick={switchToSepolia}
          className="inline-flex items-center gap-2 rounded-sm border-2 border-seal px-5 py-2.5 font-mono text-sm uppercase tracking-wide text-seal hover:bg-seal hover:text-paper-raised transition-colors"
        >
          <AlertTriangle size={15} /> Switch to Sepolia
        </button>
      </div>
    );
  }

  if (loading) {
    return <p className="text-center py-20 font-mono text-sm text-ink-muted">Reading the chain...</p>;
  }

  if (receipt) {
    return (
      <div className="px-5 py-14">
        {ErrorBanner}
        <VoteReceipt {...receipt} />
      </div>
    );
  }

  if (voterStatus && !voterStatus.isWhitelisted) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center">
        <Lock className="mx-auto mb-4 text-ink-faint" size={32} />
        <h2 className="font-display text-2xl font-semibold mb-3">Not on the voter list</h2>
        <p className="text-ink-muted">
          This address isn't whitelisted for this election. Ask the election admin to add it, or
          connect the wallet address they whitelisted for you.
        </p>
      </div>
    );
  }

  if (electionState === 0) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center">
        <h2 className="font-display text-2xl font-semibold mb-3">Voting hasn't opened yet</h2>
        <p className="text-ink-muted">Check back once the admin starts the election.</p>
      </div>
    );
  }

  if (electionState === 2) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center">
        <h2 className="font-display text-2xl font-semibold mb-3">Voting has ended</h2>
        <p className="text-ink-muted">Head to the Dashboard to see the final tally.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-5 py-10">
      {ErrorBanner}
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint mb-2">
        Ballot
      </p>
      <h1 className="font-display text-2xl font-bold mb-6">Cast your vote</h1>
      <div className="bg-paper-raised border border-paper-line rounded-md p-6">
        {candidates.map((c) => (
          <CandidateEntry
            key={c.id.toString()}
            candidate={c}
            onVote={handleVote}
            voting={voting}
            disabled={voting}
            isSelected={selectedId === Number(c.id)}
          />
        ))}
      </div>
      <p className="text-xs text-ink-faint mt-4 text-center">
        One vote per wallet. Once submitted, it's permanent and cannot be changed.
      </p>
    </div>
  );
}
