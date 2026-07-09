import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Vote from "./pages/Vote";
import Admin from "./pages/Admin";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/vote" element={<Vote />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </main>
      <footer className="border-t border-paper-line py-6 text-center">
        <p className="font-mono text-[11px] text-ink-faint uppercase tracking-wide">
          Every entry in this ledger is verifiable on Sepolia &middot; nothing here relies on
          trust
        </p>
      </footer>
    </div>
  );
}
