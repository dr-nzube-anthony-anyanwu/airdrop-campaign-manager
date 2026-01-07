# 🪂 Airdrop Campaign Manager

A comprehensive full-stack web application for managing and executing token airdrop campaigns on the Ethereum blockchain. Efficiently distribute tokens to multiple recipients with a user-friendly interface, intelligent validation, and seamless MetaMask integration.

## 📋 Table of Contents

- [Features](#-features)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Installation & Setup](#-installation--setup)
- [Configuration](#-configuration)
- [Running the Application](#-running-the-application)
- [Usage Guide](#-usage-guide)
- [API Documentation](#-api-documentation)
- [Smart Contracts](#-smart-contracts)
- [Network Configuration](#-network-configuration)
- [Troubleshooting](#-troubleshooting)
- [Development](#-development)

## ✨ Features

### Wallet & Network Management
- **MetaMask Integration**: Secure wallet connection with automatic detection
- **Network Validation**: Automatic detection of Ethereum Sepolia Testnet
- **Network Switching**: One-click network switching with error handling
- **Account Management**: Real-time account change detection and updates
- **Balance Display**: Live token balance display with proper decimal formatting

### Airdrop Management
- **Batch Processing**: Execute airdrops to multiple recipients in a single transaction
- **CSV Import**: Bulk import recipient addresses and amounts from CSV files
- **Text Input**: Direct input of recipient addresses and amounts
- **Flexible Data Entry**: Support for both whitespace and newline-separated data

### Data Validation & Safety
- **Address Validation**: Real-time Ethereum address format validation
- **Amount Validation**: Numeric validation with support for decimals
- **Balance Checking**: Automatic verification of token balance before execution
- **Allowance Management**: Smart token approval handling with large allowance for future airdrops
- **Transaction Monitoring**: Real-time transaction status tracking with confirmation updates

### User Interface
- **Responsive Design**: Mobile-first design that works seamlessly on all devices
- **Modern Styling**: Gradient-based design with smooth animations and transitions
- **Status Messages**: Color-coded feedback for success, errors, and information
- **Intuitive Layout**: Clear sections for wallet connection, input, and results
- **Accessibility**: Proper form labels and semantic HTML

### Backend API
- **RESTful Endpoints**: Well-structured API for CSV parsing and validation
- **Health Checks**: Endpoint monitoring and status verification
- **CSV Parsing**: Robust parsing with error handling
- **Data Validation**: Server-side validation with detailed error reporting
- **Summary Statistics**: Airdrop analytics and metrics

## 🏗️ Project Structure

```
airdrop-campaign-manager/
├── README.md                  # This file - comprehensive project documentation
├── SETUP_COMPLETE.md         # Setup completion checklist
├── IMPLEMENTATION.md         # Technical implementation details
│
├── frontend/                 # React.js frontend application
│   ├── public/
│   │   ├── index.html       # Main HTML file
│   │   └── manifest.json    # PWA manifest
│   │
│   ├── src/
│   │   ├── App.js           # Main React component with airdrop logic
│   │   ├── App.css          # Professional styling with gradient theme
│   │   ├── App.test.js      # React testing
│   │   ├── index.js         # React DOM entry point
│   │   ├── index.css        # Global styles
│   │   │
│   │   └── contracts/       # Smart contract ABIs
│   │       ├── TokenABI.json              # ERC-20 Token ABI
│   │       └── AirdropManagerABI.json     # AirdropManager contract ABI
│   │
│   ├── .env.local           # Environment variables (tokens, addresses)
│   └── package.json         # Frontend dependencies and scripts
│
├── backend/                 # Express.js backend server
│   ├── index.js            # Main server file with API routes
│   ├── airdrop.csv         # Sample CSV data for airdrop
│   └── package.json        # Backend dependencies and scripts
│
├── contracts/              # Smart contract source files (directory)
│   └── [Contract files deployed via Remix]
│
├── scripts/                # Utility and deployment scripts
│   └── deploy.js          # Contract deployment helper
│
└── tests/                  # Test suite
    └── airdrop.test.js    # Airdrop functionality tests
```

## 📋 Prerequisites

Before getting started, ensure you have the following installed:

- **Node.js**: v16 or higher ([Download](https://nodejs.org/))
- **npm**: Comes with Node.js
- **MetaMask Browser Extension**: ([Install](https://metamask.io/))
- **Ethereum Sepolia Testnet Account**: Required for testing
- **Sepolia ETH**: Get from [Sepolia Faucet](https://www.sepoliatech.org/) or [Alchemy Faucet](https://sepoliafaucet.com/)

### Network Requirements

- **Network**: Ethereum Sepolia Testnet
- **Chain ID**: 11155111
- **RPC Endpoint**: https://sepolia.infura.io/v3/YOUR_INFURA_KEY (or use MetaMask default)

## ⚙️ Installation & Setup

### Step 1: Clone or Navigate to Project Directory

```bash
cd c:\Users\User\Desktop\airdrop-campaign-manager
```

### Step 2: Frontend Installation

```bash
cd frontend
npm install
```

**Installed Dependencies:**
- `react@19.2.3` - UI framework
- `react-dom@19.2.3` - React DOM rendering
- `ethers@6.16.0` - Ethereum interaction library
- `react-scripts@5.0.1` - Build and development tools
- Testing libraries for quality assurance

### Step 3: Backend Installation

```bash
cd ../backend
npm install
```

**Installed Dependencies:**
- `express@5.2.1` - Web framework
- `cors@2.8.5` - CORS middleware
- `csv-parser@3.2.0` - CSV parsing utility
- `dotenv@17.2.3` - Environment variable management

## 🔧 Configuration

### Frontend Configuration (Required)

**⚠️ IMPORTANT: Never commit `.env.local` to GitHub. This file contains sensitive contract addresses.**

Create or update `frontend/.env.local` (this file is in `.gitignore`):

```env
# Network Configuration
REACT_APP_NETWORK_NAME=Ethereum Sepolia Testnet
REACT_APP_NETWORK_ID=11155111
REACT_APP_CHAIN_ID=11155111

# Smart Contract Addresses (from Remix deployment)
# IMPORTANT: Replace with YOUR actual contract addresses
REACT_APP_TOKEN_ADDRESS=YOUR_TOKEN_CONTRACT_ADDRESS
REACT_APP_AIRDROP_MANAGER_ADDRESS=YOUR_AIRDROP_MANAGER_ADDRESS
```

**How to Get Contract Addresses:**

1. Deploy your ERC-20 Token contract on Remix to Sepolia
2. Deploy your AirdropManager contract on Remix to Sepolia
3. Copy both contract addresses from the Remix deployment panel
4. Update the `.env.local` file with these addresses
5. **Do NOT** share or commit `.env.local` to version control

### Backend Configuration (Optional)

The backend works out of the box with default settings:
- **Port**: 5000 (can be changed via `PORT` environment variable)
- **CSV File**: `backend/airdrop.csv` (automatically loaded on startup)

To customize, create `backend/.env`:

```env
PORT=5000
NODE_ENV=development
```

### CSV Data Configuration

Update `backend/airdrop.csv` with your airdrop data:

```csv
address,amount
0x1234567890123456789012345678901234567890,100.5
0xabcdefabcdefabcdefabcdefabcdefabcdefabcd,250.25
0x0987654321098765432109876543210987654321,75.0
```

**CSV Format Requirements:**
- **Headers**: First row must contain `address,amount`
- **Address Format**: Valid Ethereum addresses (0x followed by 40 hex characters)
- **Amount**: Decimal numbers representing token units (not wei)
- **Encoding**: UTF-8

## 🚀 Running the Application

### Method 1: Manual Start (Recommended for Development)

**Terminal 1 - Start Backend:**

```bash
cd backend
npm start
```

Expected output:
```
╔════════════════════════════════════════════════════╗
║     Airdrop Campaign Manager Backend                ║
║     🚀 Server running on http://localhost:5000     ║
╚════════════════════════════════════════════════════╝
✓ Loaded [X] recipients from CSV
```

**Terminal 2 - Start Frontend:**

```bash
cd frontend
npm start
```

The frontend will automatically open in your default browser at `http://localhost:3000`

### Method 2: Background Processes

Alternatively, use background process managers:

```bash
# PowerShell - Backend in background
Start-Process -NoNewWindow -FilePath "cmd.exe" -ArgumentList "/c cd backend && npm start"

# Start frontend
cd frontend
npm start
```

## 📖 Usage Guide

### Basic Airdrop Flow

#### 1. Connect Wallet

```
1. Open http://localhost:3000
2. Click "Connect Wallet" button
3. MetaMask popup appears
4. Review requested permissions
5. Click "Connect" to authorize
```

**What Happens:**
- MetaMask requests account access
- Your wallet address appears in the app
- Your token balance is fetched automatically

#### 2. Verify Network

```
If you're not on Ethereum Sepolia:
1. App displays "❌ Wrong Network" warning
2. Click "Switch Network" button
3. MetaMask prompts network switch
4. Confirm the network change
```

#### 3. Enter Airdrop Data

**Option A: Manual Input**

```
Recipients (text area):
0x1234567890123456789012345678901234567890
0xabcdefabcdefabcdefabcdefabcdefabcdefabcd

Amounts (text area):
100.5
250.25
```

**Option B: Import from CSV**

Click "Import from CSV" to load data from the backend. The CSV file at `backend/airdrop.csv` will be parsed and loaded.

#### 4. Execute Airdrop

```
1. Review recipient count and total amount
2. Click "Execute Airdrop"
3. MetaMask shows transaction details
4. Confirm "Approval" transaction (if needed)
5. Confirm "Airdrop" transaction
6. Wait for confirmation
```

**Transaction Steps:**
- Step 1: Token Approval (first time only, then skipped if allowance sufficient)
- Step 2: Execute Airdrop (distributes tokens to all recipients)

#### 5. Verification

After successful execution:
- ✅ Success message displays with transaction hash
- Transaction is recorded on Sepolia blockchain
- Token balances updated for all recipients

### Advanced Usage

#### Importing Large Recipient Lists

For larger airdrops (100+ recipients):

1. Prepare CSV file with all recipients and amounts
2. Place in `backend/airdrop.csv`
3. Restart backend server
4. Use "Import from CSV" button in frontend
5. App loads all data efficiently

#### Checking Transaction Status

Get transaction details:

1. Click transaction hash from success message
2. Opens Sepolia Etherscan in new tab
3. View full transaction details and logs

#### Resetting the Form

To run another airdrop:

1. Click "Clear All" (or refresh browser)
2. Forms reset to empty state
3. Balance refreshes
4. Ready for new airdrop

## 📡 API Documentation

### Backend API Endpoints

#### Health Check

**Endpoint**: `GET /api/health`

**Description**: Verify backend server is running

**Response**:
```json
{
  "status": "ok",
  "message": "Airdrop Campaign Manager Backend is running",
  "timestamp": "2024-01-07T12:00:00.000Z"
}
```

**Usage**:
```javascript
fetch('http://localhost:5000/api/health')
  .then(res => res.json())
  .then(data => console.log(data));
```

---

#### Get Airdrop Data

**Endpoint**: `GET /api/airdrop-data`

**Description**: Retrieve current airdrop data from CSV file

**Response**:
```json
{
  "recipients": [
    "0x1234567890123456789012345678901234567890",
    "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd"
  ],
  "amounts": ["100.5", "250.25"],
  "count": 2,
  "loadedAt": "2024-01-07T12:00:00.000Z"
}
```

**Usage**:
```javascript
const data = await fetch('http://localhost:5000/api/airdrop-data')
  .then(res => res.json());
```

---

#### Parse CSV File

**Endpoint**: `POST /api/parse-csv`

**Description**: Parse and load CSV file from backend directory

**Request**: No body required

**Response**:
```json
{
  "success": true,
  "message": "Successfully loaded 150 recipients",
  "data": {
    "recipients": [...],
    "amounts": [...],
    "loadedAt": "2024-01-07T12:00:00.000Z"
  }
}
```

**Error Response**:
```json
{
  "error": "CSV file not found",
  "path": "C:\\path\\to\\airdrop.csv"
}
```

**Usage**:
```javascript
const result = await fetch('http://localhost:5000/api/parse-csv', {
  method: 'POST'
}).then(res => res.json());
```

---

#### Get Airdrop Summary

**Endpoint**: `GET /api/airdrop-data/summary`

**Description**: Get summary statistics of airdrop data

**Response**:
```json
{
  "totalRecipients": 150,
  "totalAmount": "15000.50",
  "averageAmount": "100.00",
  "loadedAt": "2024-01-07T12:00:00.000Z"
}
```

**Usage**:
```javascript
const summary = await fetch('http://localhost:5000/api/airdrop-data/summary')
  .then(res => res.json());
console.log(`Total to distribute: ${summary.totalAmount} tokens`);
```

---

#### Validate Airdrop Data

**Endpoint**: `POST /api/validate-airdrop`

**Description**: Validate recipient addresses and amounts

**Request**:
```json
{
  "recipients": [
    "0x1234567890123456789012345678901234567890",
    "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd"
  ],
  "amounts": ["100.5", "250.25"]
}
```

**Success Response** (200):
```json
{
  "valid": true,
  "message": "All 2 entries are valid",
  "count": 2
}
```

**Error Response** (400):
```json
{
  "valid": false,
  "errors": [
    "Row 1: Invalid Ethereum address \"0xinvalid\"",
    "Row 2: Invalid amount \"not-a-number\""
  ],
  "errorCount": 2
}
```

**Usage**:
```javascript
const validation = await fetch('http://localhost:5000/api/validate-airdrop', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    recipients: ['0x...', '0x...'],
    amounts: ['100', '200']
  })
}).then(res => res.json());

if (!validation.valid) {
  console.error('Validation errors:', validation.errors);
}
```

---

## 🤝 Smart Contracts

### Required Smart Contracts

Your project requires two smart contracts deployed on Sepolia:

#### 1. ERC-20 Token Contract

A standard ERC-20 token with the following functions:

```solidity
// Transfer tokens to recipient
transfer(address to, uint256 amount) public returns (bool)

// Approve spending by another contract
approve(address spender, uint256 amount) public returns (bool)

// TransferFrom with approval
transferFrom(address from, address to, uint256 amount) public returns (bool)

// Get sender's balance
balanceOf(address account) public view returns (uint256)

// Get decimals for amount calculation
decimals() public view returns (uint8)

// Get allowance for spender
allowance(address owner, address spender) public view returns (uint256)
```

#### 2. AirdropManager Contract

A contract that handles batch token distribution:

```solidity
// Execute airdrop to multiple recipients
airdrop(address[] memory recipients, uint256[] memory amounts) public

// Get contract owner
owner() public view returns (address)

// Get token address
token() public view returns (address)

// Event: AirdropExecuted(address indexed executor, uint256 recipientCount, uint256 totalAmount)
```

### Contract Deployment

**via Remix IDE:**

1. Navigate to [Remix IDE](https://remix.ethereum.org/)
2. Create contract files or paste source code
3. Compile contracts
4. Switch to "Deploy & Run Transactions" tab
5. Select "Injected Provider" environment (MetaMask)
6. Ensure MetaMask is set to Sepolia network
7. Deploy Token contract first
8. Deploy AirdropManager contract (pass token address to constructor)
9. Copy deployed addresses to `.env.local`

## 🌐 Network Configuration

### Ethereum Sepolia Testnet

**Network Details:**
- **Name**: Ethereum Sepolia Testnet
- **Chain ID**: 11155111 (0x2a539cc in hex)
- **Block Explorer**: [Sepolia Etherscan](https://sepolia.etherscan.io/)
- **RPC Endpoints**:
  - Official: `https://sepolia.infura.io/v3/{INFURA_KEY}`
  - Alchemy: `https://eth-sepolia.g.alchemy.com/v2/{ALCHEMY_KEY}`
  - Ankr: `https://rpc.ankr.com/eth_sepolia`

### MetaMask Network Setup

**Manual Setup (if needed):**

1. Open MetaMask
2. Click network selector dropdown
3. Click "Add Network"
4. Fill in details:
   - Network Name: Ethereum Sepolia
   - RPC URL: https://sepolia.infura.io/v3/YOUR_KEY
   - Chain ID: 11155111
   - Currency Symbol: SepoliaETH
   - Block Explorer: https://sepolia.etherscan.io
5. Save and switch to network

**Getting Test Tokens:**

- [Sepolia Faucet](https://www.sepoliatech.org/)
- [Alchemy Faucet](https://sepoliafaucet.com/)
- [Infura Faucet](https://www.infura.io/faucet/sepolia)

## ❓ Troubleshooting

### Common Issues and Solutions

#### "MetaMask is not installed!"

**Problem**: Browser doesn't have MetaMask extension

**Solution**:
1. Install MetaMask from [metamask.io](https://metamask.io/)
2. Create or import wallet
3. Refresh the application
4. Try connecting again

---

#### "Wrong Network" / "Please switch to Ethereum Sepolia Testnet"

**Problem**: Connected to wrong network (mainnet, different testnet, etc.)

**Solutions**:

Option 1 - Use the App's Network Switch:
1. Click "Switch Network" button
2. Approve MetaMask prompt
3. App automatically switches

Option 2 - Manual MetaMask Switch:
1. Click MetaMask icon
2. Click network dropdown
3. Select "Ethereum Sepolia" from list
4. Refresh app

Option 3 - Add Network if Missing:
1. MetaMask → Settings → Networks
2. Click "Add Network"
3. Enter Sepolia details (see Network Configuration section)
4. Save and select

---

#### "Insufficient Balance" Error

**Problem**: Your token balance is too low for the airdrop

**Causes**:
- Not enough tokens in your wallet
- Decimal conversion issue
- Contract doesn't have enough tokens

**Solutions**:

1. Verify token balance in app
2. Check MetaMask token balance
3. Ensure correct contract address in `.env.local`
4. Mint more tokens if you control the contract
5. Request tokens from project creator

---

#### "Insufficient Balance for Approval" or Allowance Errors

**Problem**: Approval transaction is failing

**Solutions**:

1. Check SepoliaETH balance (needed for gas)
   - Get from [faucet](https://sepoliafaucet.com/)
   
2. Reset MetaMask account:
   - Settings → Advanced → Reset Account
   - This clears nonce issues
   
3. Increase gas limit:
   - Manually edit MetaMask transaction
   - Set gas limit to 100000+

4. Check contract approval:
   ```javascript
   // View current allowance
   const allowance = await tokenContract.allowance(yourAddress, airdropAddress);
   console.log(allowance.toString());
   ```

---

#### "User rejected transaction" / Transaction Canceled

**Problem**: User clicked "Cancel" on MetaMask popup

**Solution**: Legitimate user action. To retry:
1. Click "Execute Airdrop" again
2. Approve MetaMask prompt
3. Confirm all transactions

---

#### Application crashes or shows blank screen

**Problem**: React app not loading properly

**Solutions**:

1. Check browser console for errors:
   - Press F12 to open DevTools
   - Check Console tab for red errors
   
2. Clear browser cache:
   - Ctrl+Shift+Delete (or Cmd+Shift+Delete on Mac)
   - Select "All time"
   - Clear cookies and cache
   
3. Restart development server:
   ```bash
   cd frontend
   # Stop the server (Ctrl+C)
   # Clear cache
   rm -r node_modules/.cache
   # Restart
   npm start
   ```

4. Check .env.local:
   - Verify all contract addresses are valid
   - Ensure no spaces or typos

---

#### CSV Import Not Working

**Problem**: "Import from CSV" button doesn't load data

**Solutions**:

1. Verify backend is running:
   ```bash
   curl http://localhost:5000/api/health
   ```
   Should return success response

2. Check CSV file exists:
   - Verify `backend/airdrop.csv` exists
   - Check file format (see CSV Configuration section)

3. Restart backend and frontend:
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm start

   # Terminal 2 - Frontend  
   cd frontend
   npm start
   ```

4. Check browser console for errors (F12)

---

#### Invalid Address Error

**Problem**: "Invalid address: 0x..." error when executing airdrop

**Solutions**:

1. Verify address format:
   - Must start with `0x`
   - Must be 42 characters total
   - Must use valid hex characters (0-9, a-f)

2. Check for extra spaces:
   - Remove leading/trailing whitespace
   - Paste addresses carefully

3. Validate addresses online:
   - Use [Etherscan Address Checker](https://sepolia.etherscan.io/)
   - Ensures addresses exist or are valid format

---

#### Gas/Fee Estimation Issues

**Problem**: "Gas estimation failed" or very high gas prices

**Solutions**:

1. Check gas prices:
   - Visit [Sepolia Gas Tracker](https://sepolia.etherscan.io/gastracker)
   - Current gas price often very low on testnet

2. Ensure sufficient SepoliaETH:
   - Get from [faucet](https://sepoliafaucet.com/)
   - Need at least 0.1 SepoliaETH for gas

3. Reduce batch size:
   - Smaller airdrops use less gas
   - Split into multiple transactions if needed

4. Check network health:
   - Sepolia might be congested
   - Wait a few minutes and try again

---

#### Hardhat Test Addresses Don't Work

**Problem**: Addresses from Hardhat local environment fail on Sepolia

**Why**: Hardhat default test addresses are ONLY for local testing:
- `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`
- `0x70997970C51812dc3A010C7d01b50e0d17dc79C8`
- `0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC`

These don't exist on Sepolia. Use real wallet addresses instead.

---

## 🛠️ Development

### Project Scripts

#### Frontend

```bash
# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test

# Eject (not recommended)
npm run eject
```

#### Backend

```bash
# Start server
npm start

# Development mode (if nodemon installed)
npm run dev

# Run tests
npm test
```

### Key Files for Development

**Frontend**:
- `src/App.js` - Main component with airdrop logic
- `src/App.css` - Application styling
- `src/contracts/` - Contract ABIs

**Backend**:
- `index.js` - API route definitions
- `airdrop.csv` - Sample data file

### Testing Your Airdrop

1. **Test with Small Amount First**:
   ```csv
   address,amount
   0xYourTestAddress,0.001
   ```

2. **Monitor Transaction**:
   - Copy transaction hash from success message
   - Check on [Sepolia Etherscan](https://sepolia.etherscan.io/)
   - Verify token transfers

3. **Check Recipient Balance**:
   - Import token address in MetaMask
   - View token balance for recipient addresses
   - Verify amounts match expectations

### Adding New Features

See [IMPLEMENTATION.md](IMPLEMENTATION.md) for technical architecture and development guide.

## 📝 License

This project is open source and available under the MIT License.

## 📞 Support & Contacts

For issues or questions:
1. Check the [Troubleshooting](#-troubleshooting) section
2. Review [IMPLEMENTATION.md](IMPLEMENTATION.md) for technical details
3. Check console output for error messages
   - Connect MetaMask wallet
   - Ensure you're on Ethereum Sepolia Testnet
   - Create and execute airdrop campaigns

## 📖 Usage Guide

### 1. Connect Wallet
- Click "Connect MetaMask Wallet" button
- Approve connection in MetaMask popup
- Ensure you're on Ethereum Sepolia Testnet (auto-switch available)

### 2. Prepare Recipients Data

**Option A: Import CSV**
- Upload a CSV file with columns: `address`, `amount`
- Addresses must be valid Ethereum addresses
- Amounts are in Ether

**Option B: Manual Entry**
- Enter recipient addresses (one per line)
- Enter corresponding amounts in Ether (one per line)
- Must have equal number of addresses and amounts

### 3. Execute Airdrop
- Review recipient count and amounts
- Click "Execute Airdrop"
- Confirm transaction in MetaMask
- Wait for confirmation
- See transaction hash on success

## 🔌 Backend API Endpoints

### Health Check
```bash
GET http://localhost:5000/api/health
```

### Get Airdrop Data
```bash
GET http://localhost:5000/api/airdrop-data
```
Returns parsed recipients and amounts from CSV.

### Parse CSV
```bash
POST http://localhost:5000/api/parse-csv
```
Parses and loads the `airdrop.csv` file.

### Get Summary
```bash
GET http://localhost:5000/api/airdrop-data/summary
```
Returns: total recipients, total amount, average amount.

### Validate Data
```bash
POST http://localhost:5000/api/validate-airdrop
Content-Type: application/json

{
  "recipients": ["0x123...", "0x456..."],
  "amounts": ["10.5", "20.0"]
}
```

## 📝 CSV Format

```csv
address,amount
0xAb5801a77d01b1a1914dEf8d96d0d9f53a8e906d,10.5
0x1234567890123456789012345678901234567890,20.0
0x0987654321098765432109876543210987654321,15.25
```

### Requirements:
- Column headers: `address` and `amount`
- Each row must have both address and amount
- Addresses must be valid Ethereum format (0x + 40 hex characters)
- Amounts are in Ether (will be converted to Wei automatically)

## 🔐 Security Considerations

1. **Private Keys**: Never share your private keys. MetaMask manages them securely.
2. **Transaction Validation**: Always review recipient addresses and amounts before confirming.
3. **Network Verification**: The app confirms you're on Sepolia before allowing transactions.
4. **Smart Contracts**: Ensure contracts are properly audited and verified.

## 🧪 Testing

### Run Frontend Tests
```bash
cd frontend
npm test
```

### Run Backend Tests
```bash
cd backend
npm test
```

## 📊 Sample Workflow

1. Prepare CSV file with recipient addresses and amounts
2. Start backend server (`npm start` in `/backend`)
3. Start frontend app (`npm start` in `/frontend`)
4. Connect MetaMask wallet to localhost:3000
5. Ensure you're on Ethereum Sepolia Testnet
6. Upload CSV or enter data manually
7. Review the data validation results
8. Click "Execute Airdrop"
9. Confirm transaction in MetaMask
10. Wait for blockchain confirmation
11. View transaction hash and completion message

## 🛠️ Technology Stack

### Frontend
- **React 19**: UI framework
- **Ethers.js 6**: Blockchain interaction
- **CSS3**: Responsive styling
- **MetaMask Integration**: Wallet connection

### Backend
- **Node.js**: Runtime
- **Express**: Web framework
- **csv-parser**: CSV file parsing
- **CORS**: Cross-origin resource sharing

### Smart Contracts
- **Solidity**: Contract language
- **Remix IDE**: Development environment
- **Ethereum Sepolia**: Test network

## 📁 File Structure

### Frontend
- `App.js` - Main component with airdrop logic and UI
- `App.css` - Comprehensive styling with responsive design
- `contracts/AirdropManagerABI.json` - Contract interface
- `.env.local` - Configuration (contract addresses)

### Backend
- `index.js` - Express server with API endpoints
- `airdrop.csv` - Sample data file
- `package.json` - Dependencies

## 🐛 Troubleshooting

### MetaMask Not Connecting
- Ensure MetaMask extension is installed
- Try reloading the page
- Check that MetaMask is unlocked

### Wrong Network
- Click "Switch to Sepolia" button
- MetaMask will prompt you to switch networks
- If network not available, it will be added automatically

### CSV Upload Not Working
- Verify CSV format (comma-separated)
- Ensure columns are named "address" and "amount"
- Check file encoding (UTF-8)

### Transaction Failing
- Verify you have SepoliaETH in wallet
- Check that addresses are valid (0x + 40 hex characters)
- Ensure contract addresses are correct in `.env.local`
- Verify token contract has sufficient balance

## 📚 Resources

- [Ethers.js Documentation](https://docs.ethers.org/)
- [MetaMask Developer Docs](https://docs.metamask.io/)
- [Ethereum Sepolia Faucet](https://www.sepoliatech.org/)
- [Remix IDE](https://remix.ethereum.org/)

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues.

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the smart contract deployment
3. Verify configuration in `.env.local`
4. Check backend API health: `GET http://localhost:5000/api/health`

---

**Happy airdropping! 🚀**
