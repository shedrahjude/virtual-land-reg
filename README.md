# 🏗️ Virtual Land Registry (Powered by Hedera)

**Virtual Land Registry** is a decentralized platform for recording, verifying, and managing **metaverse land ownership** and **development tracking** using **Hedera Hashgraph**.  
Each parcel of land exists as a **unique NFT** on Hedera, ensuring transparent, secure, and verifiable ownership across the virtual world.

---

## 🌐 Overview

This project leverages **Hedera Token Service (HTS)**, **Hedera Smart Contracts**, and **Mirror Node APIs** to create a **Web3-based land registry system** that supports:

- NFT-based land parcel representation.  
- On-chain land development tracking.  
- Transparent audit trails of ownership.  
- Tokenized in-app economy and governance.

---

## 🔹 Core Features

### 1. 🏡 NFT-Based Land Ownership
- Each parcel of virtual land is tokenized as a **Hedera NFT** using **HTS (Hedera Token Service)**.  
- Ownership data (coordinates, parcel ID, metadata) stored on-chain.  
- Mint, transfer, and verify ownership via:
POST /api/v1/tokens
GET /api/v1/tokens/{tokenId}/nfts

yaml
Copy code
- Smart contracts enforce **proof-of-ownership** and resale conditions.

---

### 2. 🏗️ Smart Contract–Driven Land Development Tracking
- Landowners or developers can log **construction, leasing, or zoning activities** via **Hedera Smart Contracts**.  
- Each development milestone is timestamped and stored immutably on the ledger.  
- Uses Solidity smart contracts deployed through the **Hedera Smart Contract Service**:
- `recordDevelopment(parcelId, milestone, metadata)`
- `getDevelopmentHistory(parcelId)`

---

### 3. 🔍 Transaction Transparency via Mirror Node
- Integrates **Mirror Node API** for real-time land ownership and transaction tracking.  
- Retrieve parcel transfers and historical data via:
GET /api/v1/transactions
GET /api/v1/topics/{topicId}/messages

yaml
Copy code
- Enables users to **view public audit trails** for all ownership and development activities.

---

### 4. 💰 Tokenized Land Economy
- Implements a **fungible token** (e.g., `$LAND`) using HTS for:
- Land purchases and transfers  
- In-app staking for governance  
- Developer rewards  
- Governance and staking logic enforced by smart contracts.  
- Token operations handled via:
POST /api/v1/tokens
POST /api/v1/accounts/{accountId}/tokens

yaml
Copy code

---

## 🧩 Tech Stack

| Layer | Technology |
|-------|-------------|
| Blockchain | [Hedera Hashgraph](https://hedera.com) |
| Smart Contracts | Solidity + Hedera Smart Contract Service |
| Tokens | Hedera Token Service (HTS) |
| APIs | [Hedera REST API](https://docs.hedera.com/hedera/sdks-and-apis/rest-api/tokens) |
| Mirror Node | [Mirror Node API](https://mainnet.mirrornode.hedera.com/api/v1/docs/) |
| Frontend | React + TypeScript + TailwindCSS |
| Backend | Node.js + Express + Hedera SDK |
| Wallet Integration | HashPack / Blade Wallet (optional) |

---

## 🏗️ System Architecture

Frontend (React / Next.js)
│
├── Wallet Connection (HashPack)
│
├── Backend API (Node.js + Hedera SDK)
│ ├── Mint/Transfer NFTs (HTS)
│ ├── Call Smart Contracts (Solidity)
│ └── Store metadata on IPFS
│
└── Mirror Node API
└── Fetch verified ownership + transaction history

yaml
Copy code

---

## ⚙️ Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/<your-username>/virtual-land-registry.git
cd virtual-land-registry
2. Install Dependencies
bash
Copy code
npm install
3. Add Environment Variables
Create a .env file and add:

env
Copy code
HEDERA_OPERATOR_ID=your-hedera-account-id
HEDERA_OPERATOR_KEY=your-private-key
NETWORK=testnet
IPFS_API_KEY=your-ipfs-api-key
4. Run the Application
bash
Copy code
npm run dev
💡 Example Workflow
Admin / Developer mints new land parcel NFTs via Hedera HTS.

User connects wallet (e.g., HashPack) to buy or transfer land.

Smart contract records development updates and ownership changes.

Mirror Node API displays verified transaction history and audit trails.

$LAND tokens used for purchases, staking, and governance voting.

🧠 Smart Contract Functions (Example)
solidity
Copy code
function registerParcel(address owner, string memory parcelId, string memory metadata) public;
function transferParcel(address from, address to, string memory parcelId) public;
function recordDevelopment(string memory parcelId, string memory milestone) public;
function getDevelopmentHistory(string memory parcelId) public view returns (string[] memory);
📡 API References
Hedera REST API:
https://docs.hedera.com/hedera/sdks-and-apis/rest-api/tokens

Hedera Smart Contracts:
https://hashgraph.github.io/hedera

Mirror Node API:
https://mainnet.mirrornode.hedera.com/api/v1/docs/
