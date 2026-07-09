# Ledger — On-Chain Voting System

A full-featured blockchain voting system: a Solidity smart contract (admin-managed,
whitelist-gated) deployed to Ethereum's Sepolia testnet, paired with a React
transparency dashboard that shows the whole election live — candidates, results,
and every vote as a verifiable transaction.

## How it works

- **Admin** deploys the contract, adds candidates, whitelists voter wallet
  addresses, then starts and later ends the election.
- **Voters** connect a whitelisted wallet with MetaMask and cast one vote each.
  Every vote is a real Sepolia transaction and can't be changed afterward.
- **Anyone** (no wallet required) can open the Dashboard and see live results, the
  contract address, and a full ledger of every vote transaction with links to
  Etherscan — that's the "transparency" part.

## Stack

| Layer | Tech |
|---|---|
| Smart contract | Solidity 0.8.24 |
| Contract tooling | Hardhat |
| Frontend | React 18 + Vite |
| Chain connection | ethers.js v6 + MetaMask |
| Styling | Tailwind CSS |
| Network | Ethereum Sepolia (testnet) |

## Project structure

```
voting-dapp/
├── contracts/Election.sol      the voting contract
├── scripts/deploy.js           deploys + writes address/ABI into the frontend
├── test/Election.test.js       13 tests covering access control & voting rules
├── hardhat.config.js
├── .env.example                 copy to .env and fill in
└── frontend/
    ├── src/pages/               Dashboard, Vote, Admin
    ├── src/components/          Navbar, CandidateEntry, VoteReceipt, TransactionLedger, StampBadge
    ├── src/context/Web3Context.jsx   wallet connection + contract instances
    └── src/contractData.json    auto-filled by deploy.js (address + ABI)
```

## 1. Prerequisites

- **Node.js** 18 or later
- **MetaMask** browser extension
- A free **Alchemy** ([alchemy.com](https://alchemy.com)) or **Infura**
  ([infura.io](https://infura.io)) account for a Sepolia RPC URL
- Free **Sepolia test ETH** — get some from
  [sepoliafaucet.com](https://sepoliafaucet.com) or the
  [Google Cloud Web3 faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia)
  for the wallet you'll deploy from

## 2. Deploy the contract

```bash
# from the project root
npm install
cp .env.example .env
```

Edit `.env`:
- `SEPOLIA_RPC_URL` — from your Alchemy/Infura dashboard
- `PRIVATE_KEY` — export from MetaMask (Account details → Show private key).
  **Use a wallet set aside for testing, never one holding real funds.**

Optional: change the election name in `scripts/deploy.js` (`ELECTION_TITLE`), or
set it as an env var.

```bash
npm run compile        # sanity-check the contract compiles
npm test                # run the 13 tests
npm run deploy:sepolia  # deploy — this also writes frontend/src/contractData.json
```

You'll see the deployed contract address printed — that wallet is now the
election **admin**.

> **Testing locally first (optional, no testnet ETH needed):**
> `npx hardhat node` in one terminal, then `npm run deploy:local` in another.
> Import one of the printed local private keys into MetaMask and point it at
> `http://127.0.0.1:8545` (chain ID 31337) to try the full flow before spending
> real Sepolia ETH on gas.

## 3. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open the printed local URL. The Dashboard works immediately for anyone (it reads
the chain directly, no wallet needed). To vote or manage the election, connect
MetaMask — it'll prompt you to switch to Sepolia if you're on a different network.

## 4. Using it

**As admin:** open **Admin** with the wallet you deployed from → add candidates →
whitelist voter addresses (one at a time or paste a batch) → **Start election**.
When voting should close, hit **End election**.

**As a voter:** open **Vote** with a whitelisted wallet → pick a candidate → confirm
the MetaMask transaction. You'll get a stamped receipt with the transaction hash.
One vote per wallet, permanently.

**Anyone:** the **Dashboard** shows live results and every vote transaction, with
direct Etherscan links to verify — no need to trust the UI.

## Notes & limitations

This is a learning/portfolio project, not an audited production system. A few
things worth knowing if you extend it:

- Voter eligibility is tied to a **wallet address**, not identity — whoever holds
  the whitelisted private key can vote. Real-world e-voting needs an identity
  layer on top of this.
- Votes are public on-chain by design (that's the transparency point), so this
  suits contexts like class/club elections rather than secret-ballot scenarios.
- Gas is paid in Sepolia ETH (free from faucets) by whoever calls the
  transaction — the admin for admin actions, each voter for their own vote.
- The read-only Dashboard uses ethers' public default Sepolia provider, which is
  rate-limited. For heavier traffic, add your own Alchemy/Infura URL as a
  dedicated read provider in `Web3Context.jsx`.

## Troubleshooting

| Problem | Fix |
|---|---|
| `insufficient funds` on deploy | Get more Sepolia ETH from a faucet for the deployer wallet |
| MetaMask shows wrong network | Click "Switch to Sepolia" in the navbar, or add it manually (chain ID 11155111) |
| "Not on the voter list" | The connected address hasn't been whitelisted by the admin yet |
| Dashboard says "No election deployed yet" | Run `npm run deploy:sepolia` from the root — it writes `frontend/src/contractData.json` automatically |
