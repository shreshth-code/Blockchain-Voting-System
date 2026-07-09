import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ethers } from "ethers";
import contractData from "../contractData.json";

const SEPOLIA_CHAIN_ID = 11155111;
const SEPOLIA_CHAIN_ID_HEX = "0xaa36a7";

const Web3Context = createContext(null);

export function Web3Provider({ children }) {
  const [account, setAccount] = useState(null);
  const [signer, setSigner] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [adminAddress, setAdminAddress] = useState(null);

  const contractConfigured = Boolean(contractData.address);

  // A read-only connection to public Sepolia RPC endpoints. This means anyone
  // can see candidates, results, and the transaction ledger WITHOUT installing
  // a wallet -- the whole point of a transparent, verifiable election.
  const readProvider = useMemo(() => {
    if (!contractConfigured) return null;
    try {
      return ethers.getDefaultProvider("sepolia");
    } catch {
      return null;
    }
  }, [contractConfigured]);

  const readContract = useMemo(() => {
    if (!readProvider) return null;
    return new ethers.Contract(contractData.address, contractData.abi, readProvider);
  }, [readProvider]);

  // Only available once a wallet is connected -- required for voting or admin actions.
  const writeContract = useMemo(() => {
    if (!signer || !contractConfigured) return null;
    return new ethers.Contract(contractData.address, contractData.abi, signer);
  }, [signer]);

  useEffect(() => {
    if (!readContract) return;
    readContract
      .admin()
      .then(setAdminAddress)
      .catch(() => setAdminAddress(null));
  }, [readContract]);

  const isAdmin = Boolean(
    account && adminAddress && account.toLowerCase() === adminAddress.toLowerCase()
  );
  const isCorrectNetwork = chainId === null ? true : chainId === SEPOLIA_CHAIN_ID;

  const disconnect = useCallback(() => {
    setAccount(null);
    setSigner(null);
  }, []);

  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      setError("No wallet found. Install MetaMask to connect and vote.");
      return;
    }
    setConnecting(true);
    setError(null);
    try {
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await browserProvider.send("eth_requestAccounts", []);
      const network = await browserProvider.getNetwork();
      const currentSigner = await browserProvider.getSigner();
      setAccount(accounts[0]);
      setSigner(currentSigner);
      setChainId(Number(network.chainId));
    } catch (err) {
      setError(err?.info?.error?.message || err?.message || "Couldn't connect wallet");
    } finally {
      setConnecting(false);
    }
  }, []);

  const switchToSepolia = useCallback(async () => {
    if (!window.ethereum) return;
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }],
      });
    } catch (switchError) {
      if (switchError?.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: SEPOLIA_CHAIN_ID_HEX,
                chainName: "Sepolia",
                nativeCurrency: { name: "Sepolia ETH", symbol: "ETH", decimals: 18 },
                rpcUrls: ["https://rpc.sepolia.org"],
                blockExplorerUrls: ["https://sepolia.etherscan.io"],
              },
            ],
          });
        } catch (addError) {
          setError(addError?.message || "Couldn't add Sepolia network");
        }
      } else {
        setError(switchError?.message || "Couldn't switch network");
      }
    }
  }, []);

  useEffect(() => {
    if (!window.ethereum) return undefined;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        disconnect();
      } else {
        setAccount(accounts[0]);
      }
    };
    const handleChainChanged = (hexChainId) => {
      setChainId(parseInt(hexChainId, 16));
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);
    return () => {
      window.ethereum.removeListener?.("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener?.("chainChanged", handleChainChanged);
    };
  }, [disconnect]);

  const value = {
    account,
    chainId,
    connecting,
    error,
    setError,
    isAdmin,
    adminAddress,
    isCorrectNetwork,
    contractConfigured,
    contractAddress: contractData.address,
    electionNetwork: contractData.network,
    deployedBlock: contractData.deployedBlock ?? 0,
    readContract,
    writeContract,
    connectWallet,
    switchToSepolia,
    disconnect,
  };

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>;
}

export function useWeb3() {
  const ctx = useContext(Web3Context);
  if (!ctx) {
    throw new Error("useWeb3 must be used within a Web3Provider");
  }
  return ctx;
}
