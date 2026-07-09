# Complete Walkthrough — Deploy & Use Your Voting System

Every step below says **Where** (which app/website) and **How** (exact clicks or commands).
Do them in order. Total time is around 20–30 minutes, most of it just waiting on a faucet.

**Before you start**, check Node.js is installed: open a terminal and run `node -v` — you
need v18 or higher. And have `voting-dapp.zip` downloaded and unzipped somewhere (e.g. your
Desktop or a projects folder).

---

## PART 1 — One-time account setup

### Step 1: Install MetaMask
**Where:** your browser (Chrome, Brave, or Firefox)
**How:**
1. Go to **metamask.io** → click **Download**
2. Install the extension for your browser, then click the MetaMask icon (top-right of the browser)
3. Click **Create a new wallet** → set a password
4. It shows you a 12-word **Secret Recovery Phrase** — write it down somewhere safe (not a
   screenshot). This wallet is just for this project, so it's low-stakes, but treat the habit
   seriously.
5. Confirm the phrase when asked → you'll land on your MetaMask home screen

### Step 2: Switch MetaMask to the Sepolia test network
**Where:** MetaMask
**How:**
1. Click the network name at the top of MetaMask (probably "Ethereum Mainnet")
2. If you see a **Show test networks** toggle, turn it on
3. Select **Sepolia** from the network list

### Step 3: Get a free Sepolia RPC URL
**Where:** alchemy.com
**How:**
1. Go to **alchemy.com** → **Sign up** (free, no card needed)
2. On your Dashboard, click **Create new app**
3. Name it anything (e.g. "voting-dapp"), set Network to **Ethereum → Sepolia**, click **Create app**
4. Open the app and click **API Key** (or **View Key**)
5. Copy the **HTTPS** URL — looks like `https://eth-sepolia.g.alchemy.com/v2/yourKeyHere`

Keep that tab open, you'll paste this URL in Step 6.

### Step 4: Get free Sepolia test ETH
**Where:** a faucet website
**How:**
1. In MetaMask, click your account name to copy your wallet address (`0x...`)
2. Go to **cloud.google.com/application/web3/faucet/ethereum/sepolia**
3. Sign in with a Google account if prompted, paste your address, request tokens
4. Wait 30 seconds to a couple of minutes, then check MetaMask (confirm you're on Sepolia) —
   a small ETH balance should appear

> If that one's slow or down, try **sepoliafaucet.com** or **faucet.quicknode.com/ethereum/sepolia**
> as backups. Some faucets ask your wallet to already hold a little Mainnet ETH — the Google
> one is usually the easiest if you don't have any.

### Step 5: Export your wallet's private key
**Where:** MetaMask
**How:**
1. Click the account selector at the top
2. Click the **3 dots** next to your account → **Account details**
3. Click **Private key** → enter your MetaMask password
4. Press and hold **Hold to reveal Private Key**
5. Click to copy it

⚠️ Don't paste this anywhere except your own `.env` file in the next step. Anyone with it
controls this wallet — low risk here since it only holds test ETH, but don't build the habit
of sharing it, ever.

---

## PART 2 — Deploy the contract

**Where:** a terminal, inside the unzipped `voting-dapp` folder

### Step 6: Install and configure
```bash
cd path/to/voting-dapp
npm install
cp .env.example .env
```
Open `.env` in any text editor and fill in the two values you collected:
```
SEPOLIA_RPC_URL=<the Alchemy HTTPS URL from Step 3>
PRIVATE_KEY=<the private key from Step 5>
```
Save the file.

### Step 7: Deploy
```bash
npm run deploy:sepolia
```
This spends a tiny bit of your test ETH as gas. You'll see output like:
```
Election contract deployed!
  Address:       0x...
  Network:       sepolia
```
It also automatically writes that address into the frontend for you — nothing else to configure.

---

## PART 3 — Run the website

**Where:** the same terminal

```bash
cd frontend
npm install
npm run dev
```
It prints a local URL, usually `http://localhost:5173`. Open it in the same browser that has
MetaMask installed.

---

## PART 4 — Use it

### Step 8: Set up the election (as admin)
**Where:** the website
**How:**
1. Click **Connect wallet** (top right) → MetaMask pops up → select your account → **Connect**
2. If prompted, click **Switch to Sepolia** in the navbar
3. Click the **Admin** tab (it only appears because you're the wallet that deployed the contract)
4. Under **Candidates**: type a name (+ optional description) → **Add**. Repeat for at least 2 candidates
5. Under **Voter whitelist**: paste the wallet address(es) allowed to vote → **Whitelist**
   (one at a time, or paste several separated by commas/new lines and use the batch button)
6. Click **Start election** → confirm the transaction MetaMask pops up

### Step 9: Vote
**Where:** the website, **Vote** tab
**How:**
1. Confirm the connected wallet (top right) is one you whitelisted
2. Pick a candidate → **Cast vote** → confirm in MetaMask
3. You'll get a stamped receipt with the transaction hash — click it to see your vote on Etherscan

### Step 10: Watch results
**Where:** the website, **Dashboard** tab
**How:** just open it, no wallet needed. Live vote counts, turnout, and every vote listed with
a link to verify it yourself on Etherscan.

### Step 11: Close the election
**Where:** **Admin** tab
**How:** click **End election** → confirm in MetaMask. Results are now final.

> **Testing with more than one voter:** in MetaMask, click the account selector → **Add wallet**
> at the bottom → create a new account (not import). That's a second free address under the
> same wallet. Whitelist it too, send it a bit of test ETH (from a faucet again, or by sending
> 0.001 ETH to it from your first account inside MetaMask), then switch MetaMask to it to vote
> as a "different" person.

---

## Troubleshooting

| You see | Why | Fix |
|---|---|---|
| `insufficient funds for gas` | Wallet's out of test ETH | Get more from a faucet (Step 4) |
| MetaMask shows the wrong network | Not switched to Sepolia | Click **Switch to Sepolia** in the navbar, or switch manually in MetaMask |
| "Not on the voter list" on Vote page | That address wasn't whitelisted | Go to Admin with the deployer wallet and whitelist it |
| Dashboard says "No election deployed yet" | Step 7 hasn't run yet, or failed | Re-check that terminal's output for errors |
| Admin tab is missing | Connected wallet isn't the one that deployed the contract | Switch MetaMask to the deployer account |

Stuck on something specific? Paste me the exact error and I'll help you debug it.
