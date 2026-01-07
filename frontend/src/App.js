import { ethers } from "ethers";
import { useState, useEffect } from "react";
import AirdropManagerABI from "./contracts/AirdropManagerABI.json";
import TokenABI from "./contracts/TokenABI.json";
import "./App.css";

function App() {
  const [account, setAccount] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [chainId, setChainId] = useState(null);
  const [isCorrectNetwork, setIsCorrectNetwork] = useState(false);
  const [balance, setBalance] = useState("0");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [recipients, setRecipients] = useState("");
  const [amounts, setAmounts] = useState("");

  // Contract addresses from env
  const TOKEN_ADDRESS = process.env.REACT_APP_TOKEN_ADDRESS;
  const AIRDROP_MANAGER_ADDRESS = process.env.REACT_APP_AIRDROP_MANAGER_ADDRESS;
  const EXPECTED_CHAIN_ID = parseInt(process.env.REACT_APP_CHAIN_ID);

  // Connect wallet

  // Initialize wallet connection
  useEffect(() => {
    if (window.ethereum) {
      // Check if already connected
      checkWalletConnection();
      
      // Listen for account changes
      window.ethereum.on("accountsChanged", handleAccountsChanged);
      window.ethereum.on("chainChanged", handleChainChanged);
      
      return () => {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
        window.ethereum.removeListener("chainChanged", handleChainChanged);
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkWalletConnection = async () => {
    try {
      const ethProvider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await window.ethereum.request({ method: "eth_accounts" });
      
      if (accounts.length > 0) {
        setAccount(accounts[0]);
        setIsConnected(true);
        
        // Check network
        const network = await ethProvider.getNetwork();
        setChainId(Number(network.chainId));
        setIsCorrectNetwork(Number(network.chainId) === EXPECTED_CHAIN_ID);
        
        // Get balance
        await getTokenBalance(accounts[0], ethProvider);
      }
    } catch (error) {
      console.error("Error checking connection:", error);
    }
  };

  const handleAccountsChanged = (accounts) => {
    if (accounts.length === 0) {
      setAccount("");
      setIsConnected(false);
      setBalance("0");
    } else {
      setAccount(accounts[0]);
      checkWalletConnection();
    }
  };

  const handleChainChanged = (chainIdHex) => {
    const chainIdNum = parseInt(chainIdHex, 16);
    setChainId(chainIdNum);
    setIsCorrectNetwork(chainIdNum === EXPECTED_CHAIN_ID);
  };

  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        alert("MetaMask is not installed!");
        return;
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      const ethProvider = new ethers.BrowserProvider(window.ethereum);
      setAccount(accounts[0]);
      setIsConnected(true);
      setMessage("✅ Wallet connected successfully!");

      // Check network
      const network = await ethProvider.getNetwork();
      setChainId(Number(network.chainId));
      setIsCorrectNetwork(Number(network.chainId) === EXPECTED_CHAIN_ID);

      // Get balance
      await getTokenBalance(accounts[0], ethProvider);
    } catch (error) {
      console.error("Error connecting wallet:", error);
      setMessage("❌ Failed to connect wallet");
    }
  };

  const switchNetwork = async () => {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: `0x${EXPECTED_CHAIN_ID.toString(16)}` }],
      });
      setMessage("✅ Network switched successfully!");
      checkWalletConnection();
    } catch (error) {
      if (error.code === 4902) {
        setMessage("❌ Sepolia network not found in MetaMask. Please add it manually.");
      } else {
        console.error("Error switching network:", error);
        setMessage("❌ Failed to switch network");
      }
    }
  };

  const getTokenBalance = async (userAccount, ethProvider) => {
    try {
      const contract = new ethers.Contract(TOKEN_ADDRESS, TokenABI, ethProvider);
      const userBalance = await contract.balanceOf(userAccount);
      const decimals = await contract.decimals();
      const balanceFormatted = ethers.formatUnits(userBalance, decimals);
      setBalance(parseFloat(balanceFormatted).toFixed(4));
    } catch (error) {
      console.error("Error getting token balance:", error);
      setBalance("0");
    }
  };

  const performAirdrop = async () => {
    if (!isConnected) {
      alert("Please connect your wallet first");
      return;
    }

    if (!isCorrectNetwork) {
      alert("Please switch to Ethereum Sepolia Testnet");
      return;
    }

    if (!recipients || !amounts) {
      alert("Please enter recipients and amounts");
      return;
    }

    try {
      setLoading(true);
      setMessage("⏳ Processing airdrop...");

      // Parse input
      const recipientArray = recipients
        .split("\n")
        .map((addr) => addr.trim())
        .filter((addr) => addr.length > 0);
      const amountArray = amounts
        .split("\n")
        .map((amt) => amt.trim())
        .filter((amt) => amt.length > 0);

      if (recipientArray.length !== amountArray.length) {
        alert("Number of recipients and amounts must match");
        setLoading(false);
        return;
      }

      // Validate addresses
      for (let addr of recipientArray) {
        if (!ethers.isAddress(addr)) {
          alert(`Invalid address: ${addr}`);
          setLoading(false);
          return;
        }
      }

      // Get signer and provider
      const ethProvider = new ethers.BrowserProvider(window.ethereum);
      const newSigner = await ethProvider.getSigner();

      // Convert amounts to wei
      const amountsInWei = amountArray.map((amt) =>
        ethers.parseEther(amt)
      );

      // Calculate total amount needed
      const totalAmount = amountsInWei.reduce((sum, amt) => sum + amt, 0n);

      // Check user's token balance first
      setMessage("⏳ Checking token balance...");
      const tokenContract = new ethers.Contract(
        TOKEN_ADDRESS,
        TokenABI,
        ethProvider
      );
      
      const userBalance = await tokenContract.balanceOf(account);
      const decimals = await tokenContract.decimals();
      
      if (userBalance < totalAmount) {
        const balanceFormatted = ethers.formatUnits(userBalance, decimals);
        const totalFormatted = ethers.formatUnits(totalAmount, decimals);
        setMessage(`❌ Insufficient balance. You have ${balanceFormatted} but need ${totalFormatted}`);
        setLoading(false);
        return;
      }

      // Step 1: Approve token spending
      setMessage("⏳ Requesting token approval from MetaMask...");
      const tokenContractWithSigner = new ethers.Contract(
        TOKEN_ADDRESS,
        TokenABI,
        newSigner
      );

      // Check current allowance
      const currentAllowance = await tokenContract.allowance(
        account,
        AIRDROP_MANAGER_ADDRESS
      );

      console.log("Current allowance:", ethers.formatUnits(currentAllowance, decimals));
      console.log("Total amount needed:", ethers.formatUnits(totalAmount, decimals));

      if (currentAllowance < totalAmount) {
        // Need to approve - use a large amount to avoid needing to approve again
        const approveAmount = ethers.parseEther("999999999");
        
        console.log("Requesting approval for:", ethers.formatUnits(approveAmount, decimals));
        const approveTx = await tokenContractWithSigner.approve(
          AIRDROP_MANAGER_ADDRESS,
          approveAmount
        );
        
        setMessage("⏳ Confirming approval in MetaMask...");
        const approveReceipt = await approveTx.wait();
        
        if (approveReceipt.status === 1) {
          setMessage("✅ Approval confirmed! Now executing airdrop...");
        } else {
          setMessage("❌ Approval transaction failed");
          setLoading(false);
          return;
        }
      } else {
        console.log("Sufficient allowance already granted");
        setMessage("✅ Allowance already sufficient! Executing airdrop...");
      }

      // Step 2: Execute airdrop
      setMessage("⏳ Executing airdrop - Confirm in MetaMask...");
      const airdropContract = new ethers.Contract(
        AIRDROP_MANAGER_ADDRESS,
        AirdropManagerABI,
        newSigner
      );

      console.log("Airdrop parameters:");
      console.log("Recipients:", recipientArray);
      console.log("Amounts (in tokens):", amountArray);
      console.log("Amounts (in wei):", amountsInWei.map(a => a.toString()));

      const tx = await airdropContract.airdrop(recipientArray, amountsInWei);
      
      setMessage("⏳ Waiting for airdrop transaction confirmation...");
      const receipt = await tx.wait();

      if (receipt.status === 1) {
        setMessage(
          `✅ Airdrop successful! TX: ${receipt.hash}`
        );
        setRecipients("");
        setAmounts("");
        // Refresh balance
        await getTokenBalance(account, ethProvider);
      } else {
        setMessage("❌ Airdrop transaction failed");
      }
    } catch (error) {
      console.error("Full error object:", error);
      
      if (error.message.includes("user rejected")) {
        setMessage("❌ Transaction rejected by user");
      } else if (error.message.includes("insufficient")) {
        setMessage("❌ Insufficient balance for airdrop");
      } else if (error.message.includes("revert")) {
        setMessage("❌ Transaction reverted. Possible causes: insufficient token balance, contract issue, or invalid recipients");
      } else if (error.code === "CALL_EXCEPTION") {
        setMessage("❌ Contract call failed. Check: 1) Token balance, 2) Contract approval, 3) Contract implementation");
      } else {
        setMessage(`❌ Error: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>🎁 Airdrop Campaign Manager</h1>
        <p className="subtitle">
          Manage token airdrops on Ethereum Sepolia Testnet
        </p>
      </header>

      <main className="main-content">
        {/* Connection Status Card */}
        <div className="card status-card">
          <h2>Wallet Status</h2>
          <div className="status-info">
            {isConnected ? (
              <>
                <p className="success">✅ Connected</p>
                <p>
                  <strong>Account:</strong> {account.substring(0, 6)}...
                  {account.substring(account.length - 4)}
                </p>
                <p>
                  <strong>Token Balance:</strong> {balance} tokens
                </p>
                {chainId && (
                  <p>
                    <strong>Chain ID:</strong> {chainId}
                    {isCorrectNetwork ? (
                      <span className="success"> ✅ Correct Network</span>
                    ) : (
                      <span className="error"> ❌ Wrong Network</span>
                    )}
                  </p>
                )}
              </>
            ) : (
              <p className="error">❌ Not Connected</p>
            )}
          </div>

          <div className="button-group">
            {!isConnected ? (
              <button className="btn btn-primary" onClick={connectWallet}>
                Connect Wallet
              </button>
            ) : !isCorrectNetwork ? (
              <button className="btn btn-warning" onClick={switchNetwork}>
                Switch to Sepolia
              </button>
            ) : (
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setAccount("");
                  setIsConnected(false);
                  setBalance("0");
                  setMessage("");
                }}
              >
                Disconnect Wallet
              </button>
            )}
          </div>
        </div>

        {/* Airdrop Form */}
        {isConnected && isCorrectNetwork && (
          <div className="card form-card">
            <h2>Execute Airdrop</h2>
            <p style={{color: '#666', marginBottom: '20px', fontSize: '0.95rem'}}>
              You have <strong>{balance} tokens</strong> available. ⚠️ Enter amounts as decimal numbers (e.g., 10, 5.5, 100)
            </p>

            <div className="form-group">
              <label>Recipients (one address per line)</label>
              <textarea
                value={recipients}
                onChange={(e) => setRecipients(e.target.value)}
                placeholder="0x123abc...&#10;0x456def..."
                rows={6}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label>
                Amounts (one amount per line, in tokens)
                <span style={{color: '#dc3545', marginLeft: '5px'}}>
                  *Enter as decimal numbers like: 10, 5.5, 100
                </span>
              </label>
              <textarea
                value={amounts}
                onChange={(e) => setAmounts(e.target.value)}
                placeholder="100&#10;200..."
                rows={6}
                disabled={loading}
              />
            </div>

            <button
              className="btn btn-primary"
              onClick={performAirdrop}
              disabled={loading}
            >
              {loading ? "Processing..." : "Execute Airdrop"}
            </button>
          </div>
        )}

        {/* Message Display */}
        {message && (
          <div
            className={`message ${
              message.includes("✅")
                ? "success"
                : message.includes("⏳")
                  ? "info"
                  : "error"
            }`}
          >
            {message}
          </div>
        )}

        {/* Network Info Card */}
        <div className="card info-card">
          <h3>Network Configuration</h3>
          <p>
            <strong>Network:</strong> {process.env.REACT_APP_NETWORK_NAME}
          </p>
          <p>
            <strong>Chain ID:</strong> {process.env.REACT_APP_CHAIN_ID}
          </p>
          <p>
            <strong>Token Address:</strong>{" "}
            <code>{TOKEN_ADDRESS?.substring(0, 10)}...</code>
          </p>
          <p>
            <strong>Airdrop Manager:</strong>{" "}
            <code>{AIRDROP_MANAGER_ADDRESS?.substring(0, 10)}...</code>
          </p>
        </div>
      </main>

      <footer className="footer">
        <p>💡 Make sure MetaMask is installed and set to Ethereum Sepolia</p>
        <p>Make sure you have sufficient token balance to execute airdrops</p>
      </footer>
    </div>
  );
}

export default App;