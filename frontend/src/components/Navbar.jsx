import { NavLink } from "react-router-dom";
import { Wallet, ShieldCheck, AlertTriangle } from "lucide-react";
import { useWeb3 } from "../context/Web3Context";
import { truncateAddress } from "../utils/format";

function NavItem({ to, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `font-mono text-sm uppercase tracking-wide px-1 py-1 border-b-2 transition-colors ${
          isActive
            ? "border-stamp text-ink"
            : "border-transparent text-ink-muted hover:text-ink hover:border-ink-faint"
        }`
      }
    >
      {children}
    </NavLink>
  );
}

export default function Navbar() {
  const { account, isAdmin, isCorrectNetwork, connecting, connectWallet, switchToSepolia } =
    useWeb3();

  return (
    <header className="border-b-2 border-ink bg-paper-raised">
      <div className="max-w-5xl mx-auto px-5 py-4 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-full border-2 border-ink flex items-center justify-center font-display font-bold text-sm">
            L
          </span>
          <span className="font-display font-semibold text-lg tracking-tight">Ledger</span>
        </div>

        <nav className="flex items-center gap-5">
          <NavItem to="/">Dashboard</NavItem>
          <NavItem to="/vote">Vote</NavItem>
          {isAdmin && <NavItem to="/admin">Admin</NavItem>}
        </nav>

        {account ? (
          !isCorrectNetwork ? (
            <button
              onClick={switchToSepolia}
              className="inline-flex items-center gap-2 rounded-sm border-2 border-seal bg-seal-light px-3 py-1.5 font-mono text-xs uppercase tracking-wide text-seal hover:bg-seal hover:text-paper-raised transition-colors"
            >
              <AlertTriangle size={13} /> Switch to Sepolia
            </button>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-sm border-2 border-verified bg-verified-light px-3 py-1.5 font-mono text-xs text-verified">
              {isAdmin && <ShieldCheck size={13} />}
              {truncateAddress(account)}
            </span>
          )
        ) : (
          <button
            onClick={connectWallet}
            disabled={connecting}
            className="inline-flex items-center gap-2 rounded-sm border-2 border-ink px-3 py-1.5 font-mono text-xs uppercase tracking-wide hover:bg-ink hover:text-paper-raised transition-colors disabled:opacity-50"
          >
            <Wallet size={13} /> {connecting ? "Connecting..." : "Connect wallet"}
          </button>
        )}
      </div>
    </header>
  );
}
