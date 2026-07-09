import { useCallback, useEffect, useState } from "react";
import { ethers } from "ethers";
import {
  ShieldCheck,
  UserPlus,
  UserMinus,
  Play,
  Square,
  CheckCircle2,
  XCircle,
  Wallet,
  AlertTriangle,
} from "lucide-react";
import { useWeb3 } from "../context/Web3Context";
import { truncateAddress, STATE_LABELS, entryNumber } from "../utils/format";
import CandidateEntry from "../components/CandidateEntry";
import StampBadge from "../components/StampBadge";

function Section({ eyebrow, title, children }) {
  return (
    <section className="bg-paper-raised border border-paper-line rounded-md p-6">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint mb-2">
        {eyebrow}
      </p>
      <h2 className="font-display text-xl font-semibold mb-4">{title}</h2>
      {children}
    </section>
  );
}

function TextField({ label, ...props }) {
  return (
    <label className="block">
      <span className="block text-xs font-mono uppercase tracking-wide text-ink-muted mb-1">
        {label}
      </span>
      <input
        {...props}
        className="w-full rounded-sm border-2 border-paper-line bg-paper px-3 py-2 text-sm text-ink focus:border-ink transition-colors"
      />
    </label>
  );
}

export default function Admin() {
  const {
    account,
    isAdmin,
    adminAddress,
    isCorrectNetwork,
    connectWallet,
    switchToSepolia,
    writeContract,
    readContract,
    contractConfigured,
  } = useWeb3();

  const [state, setState] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [voters, setVoters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const [candidateName, setCandidateName] = useState("");
  const [candidateDesc, setCandidateDesc] = useState("");
  const [singleAddress, setSingleAddress] = useState("");
  const [bulkAddresses, setBulkAddresses] = useState("");

  const loadData = useCallback(async () => {
    if (!readContract) return;
    try {
      const [s, c, addrs] = await Promise.all([
        readContract.state(),
        readContract.getAllCandidates(),
        readContract.getAllVoterAddresses(),
      ]);
      setState(Number(s));
      setCandidates(c);
      const statuses = await Promise.all(
        addrs.map((a) =>
          readContract.getVoterStatus(a).then((st) => ({
            address: a,
            isWhitelisted: st.isWhitelisted,
            hasVoted: st.hasVoted,
            votedCandidateId: Number(st.votedCandidateId),
          }))
        )
      );
      setVoters(statuses);
    } catch (err) {
      console.error("Failed to load admin data:", err);
    } finally {
      setLoading(false);
    }
  }, [readContract]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const runAction = async (fn, successText) => {
    setBusy(true);
    setMessage(null);
    try {
      const tx = await fn();
      await tx.wait();
      setMessage({ type: "success", text: successText });
      await loadData();
      return true;
    } catch (err) {
      setMessage({
        type: "error",
        text: err?.info?.error?.message || err?.reason || err?.message || "Transaction failed",
      });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    if (!candidateName.trim()) return;
    const ok = await runAction(
      () => writeContract.addCandidate(candidateName.trim(), candidateDesc.trim()),
      `Added candidate "${candidateName.trim()}"`
    );
    if (ok) {
      setCandidateName("");
      setCandidateDesc("");
    }
  };

  const handleWhitelistSingle = async (e) => {
    e.preventDefault();
    const address = singleAddress.trim();
    if (!ethers.isAddress(address)) {
      setMessage({ type: "error", text: "That doesn't look like a valid wallet address" });
      return;
    }
    const ok = await runAction(() => writeContract.whitelistVoter(address), "Voter whitelisted");
    if (ok) setSingleAddress("");
  };

  const handleWhitelistBulk = async (e) => {
    e.preventDefault();
    const addresses = [...new Set(bulkAddresses.split(/[\s,]+/).map((a) => a.trim()).filter(Boolean))];
    if (addresses.length === 0) return;
    const invalid = addresses.filter((a) => !ethers.isAddress(a));
    if (invalid.length > 0) {
      setMessage({
        type: "error",
        text: `${invalid.length} invalid address(es) in the list - fix and try again`,
      });
      return;
    }
    const ok = await runAction(
      () => writeContract.whitelistVotersBulk(addresses),
      `Whitelisted ${addresses.length} voter(s)`
    );
    if (ok) setBulkAddresses("");
  };

  const handleRemoveVoter = (address) => {
    runAction(() => writeContract.removeVoter(address), "Voter removed");
  };

  const handleStart = () => runAction(() => writeContract.startElection(), "Election started");
  const handleEnd = () => runAction(() => writeContract.endElection(), "Election ended");

  if (!contractConfigured) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center text-ink-muted">
        No election has been deployed yet.
      </div>
    );
  }

  if (!account) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center">
        <h2 className="font-display text-2xl font-semibold mb-3">Admin access</h2>
        <p className="text-ink-muted mb-6">Connect the wallet that deployed this election.</p>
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
        <h2 className="font-display text-2xl font-semibold mb-3">Wrong network</h2>
        <button
          onClick={switchToSepolia}
          className="inline-flex items-center gap-2 rounded-sm border-2 border-seal px-5 py-2.5 font-mono text-sm uppercase tracking-wide text-seal hover:bg-seal hover:text-paper-raised transition-colors"
        >
          <AlertTriangle size={15} /> Switch to Sepolia
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center">
        <h2 className="font-display text-2xl font-semibold mb-3">Access restricted</h2>
        <p className="text-ink-muted">
          This wallet isn't the election admin.
          {adminAddress && (
            <>
              {" "}
              Only <span className="font-mono">{truncateAddress(adminAddress)}</span> can manage
              this election.
            </>
          )}
        </p>
      </div>
    );
  }

  if (loading) {
    return <p className="text-center py-20 font-mono text-sm text-ink-muted">Reading the chain...</p>;
  }

  return (
    <div className="max-w-3xl mx-auto px-5 py-10 space-y-8">
      <div className="flex items-center gap-2">
        <ShieldCheck className="text-verified" size={20} />
        <p className="font-mono text-xs uppercase tracking-wide text-verified">
          Admin mode &middot; {truncateAddress(account)}
        </p>
      </div>

      {message && (
        <div
          className={`border-2 px-4 py-3 rounded-sm text-sm flex items-start gap-2 ${
            message.type === "success"
              ? "border-verified bg-verified-light text-verified"
              : "border-stamp bg-stamp-light text-stamp"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
          ) : (
            <XCircle size={16} className="shrink-0 mt-0.5" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <Section eyebrow="Entry No. 001 · Lifecycle" title="Election status">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <StampBadge
            label={state !== null ? STATE_LABELS[state] : "..."}
            tone={state === 1 ? "verified" : state === 2 ? "faint" : "seal"}
          />
          {state === 0 && (
            <button
              onClick={handleStart}
              disabled={busy || candidates.length < 2}
              title={candidates.length < 2 ? "Add at least 2 candidates first" : ""}
              className="inline-flex items-center gap-2 rounded-sm border-2 border-verified text-verified px-4 py-2 font-mono text-sm uppercase tracking-wide hover:bg-verified hover:text-paper-raised transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-verified"
            >
              <Play size={14} /> Start election
            </button>
          )}
          {state === 1 && (
            <button
              onClick={handleEnd}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-sm border-2 border-stamp text-stamp px-4 py-2 font-mono text-sm uppercase tracking-wide hover:bg-stamp hover:text-paper-raised transition-colors disabled:opacity-40"
            >
              <Square size={14} /> End election
            </button>
          )}
        </div>
        {state === 0 && candidates.length < 2 && (
          <p className="text-xs text-ink-faint mt-3">
            Add at least 2 candidates below before you can start the election.
          </p>
        )}
      </Section>

      <Section eyebrow="Entry No. 002 · Candidates" title="Candidates on the ballot">
        {candidates.length === 0 ? (
          <p className="text-sm text-ink-muted mb-4">No candidates added yet.</p>
        ) : (
          <div className="mb-4">
            {candidates.map((c) => (
              <CandidateEntry key={c.id.toString()} candidate={c} />
            ))}
          </div>
        )}

        {state === 0 ? (
          <form onSubmit={handleAddCandidate} className="grid sm:grid-cols-2 gap-3 pt-2">
            <TextField
              label="Name"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              placeholder="e.g. Aditi Sharma"
              required
            />
            <TextField
              label="Description / party (optional)"
              value={candidateDesc}
              onChange={(e) => setCandidateDesc(e.target.value)}
              placeholder="e.g. Independent"
            />
            <button
              type="submit"
              disabled={busy || !candidateName.trim()}
              className="sm:col-span-2 inline-flex items-center justify-center gap-2 rounded-sm border-2 border-ink px-4 py-2 font-mono text-sm uppercase tracking-wide hover:bg-ink hover:text-paper-raised transition-colors disabled:opacity-40"
            >
              Add candidate
            </button>
          </form>
        ) : (
          <p className="text-xs text-ink-faint">
            Candidates can only be added before the election starts.
          </p>
        )}
      </Section>

      <Section eyebrow="Entry No. 003 · Whitelist" title="Voter whitelist">
        <div className="grid sm:grid-cols-2 gap-6 mb-6">
          <form onSubmit={handleWhitelistSingle} className="space-y-3">
            <TextField
              label="Add one address"
              value={singleAddress}
              onChange={(e) => setSingleAddress(e.target.value)}
              placeholder="0x..."
            />
            <button
              type="submit"
              disabled={busy || !singleAddress.trim()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-sm border-2 border-ink px-4 py-2 font-mono text-sm uppercase tracking-wide hover:bg-ink hover:text-paper-raised transition-colors disabled:opacity-40"
            >
              <UserPlus size={14} /> Whitelist
            </button>
          </form>

          <form onSubmit={handleWhitelistBulk} className="space-y-3">
            <label className="block">
              <span className="block text-xs font-mono uppercase tracking-wide text-ink-muted mb-1">
                Bulk add (one per line)
              </span>
              <textarea
                value={bulkAddresses}
                onChange={(e) => setBulkAddresses(e.target.value)}
                rows={3}
                placeholder={"0xabc...\n0xdef..."}
                className="w-full rounded-sm border-2 border-paper-line bg-paper px-3 py-2 text-sm font-mono text-ink focus:border-ink transition-colors"
              />
            </label>
            <button
              type="submit"
              disabled={busy || !bulkAddresses.trim()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-sm border-2 border-ink px-4 py-2 font-mono text-sm uppercase tracking-wide hover:bg-ink hover:text-paper-raised transition-colors disabled:opacity-40"
            >
              <UserPlus size={14} /> Bulk whitelist
            </button>
          </form>
        </div>

        {voters.length === 0 ? (
          <p className="text-sm text-ink-muted">No voters whitelisted yet.</p>
        ) : (
          <ul className="divide-y divide-paper-line">
            {voters.map((v, i) => (
              <li key={v.address} className="py-3 flex items-center gap-3 text-sm">
                <span className="font-mono text-xs text-ink-faint w-16 shrink-0 tabular">
                  No. {entryNumber(i + 1)}
                </span>
                <span className="font-mono text-ink flex-1 truncate">{truncateAddress(v.address, 6)}</span>
                {v.hasVoted ? (
                  <span className="font-mono text-xs text-verified shrink-0">Voted</span>
                ) : (
                  <span className="font-mono text-xs text-ink-faint shrink-0">Not voted</span>
                )}
                <button
                  onClick={() => handleRemoveVoter(v.address)}
                  disabled={busy || v.hasVoted}
                  title={v.hasVoted ? "Can't remove a voter who already voted" : "Remove voter"}
                  className="text-ink-faint hover:text-stamp disabled:opacity-30 disabled:hover:text-ink-faint transition-colors shrink-0"
                >
                  <UserMinus size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
