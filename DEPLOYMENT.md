# 🚀 Contract Deployment Guide

## 📋 Prerequisites
- MetaMask browser extension
- Sepolia testnet ETH (get from [Sepolia Faucet](https://sepoliafaucet.com/))
- Remix IDE access

## 🔧 Step-by-Step Deployment

### 1. Deploy Smart Contract
1. **Go to Remix IDE**: https://remix.ethereum.org/
2. **Create new file**: Create `VerifyChain.sol`
3. **Copy contract code**: Copy the entire contract from `contracts/VerifyChain.sol`
4. **Compile contract**:
   - Go to "Solidity Compiler" tab
   - Set compiler version to `0.8.19`
   - Click "Compile VerifyChain.sol"
5. **Deploy contract**:
   - Go to "Deploy & Run Transactions" tab
   - Set environment to "Injected Provider - MetaMask"
   - Make sure MetaMask is connected to Sepolia testnet
   - Click "Deploy"
   - Confirm transaction in MetaMask

### 2. Update Contract Address
1. **Copy deployed address**: After deployment, copy the contract address
2. **Update in code**: Open `src/contractABI.js`
3. **Replace address**: Update `contractAddress` with your deployed address:
   ```javascript
   export const CONTRACT_CONFIG = {
     contractAddress: "YOUR_DEPLOYED_CONTRACT_ADDRESS"
   }
   ```

### 3. Test the System
1. **Start the app**: `npm run dev`
2. **Connect wallet**: Make sure MetaMask is connected to Sepolia
3. **Test workflow**:
   - Submit a product as Product Owner
   - Approve product as Admin
   - Verify product as Customer

## 🔍 Troubleshooting

### Common Issues:
- **"Contract not deployed"**: Make sure you've updated the contract address
- **"Insufficient funds"**: Get more Sepolia ETH from faucet
- **"Function not found"**: Make sure you deployed the correct contract version
- **"Network error"**: Ensure MetaMask is connected to Sepolia testnet

### Network Settings:
- **Network Name**: Sepolia Testnet
- **RPC URL**: https://sepolia.infura.io/v3/YOUR_PROJECT_ID
- **Chain ID**: 11155111
- **Currency Symbol**: ETH

## 📞 Support
If you encounter issues:
1. Check the browser console for error messages
2. Verify contract deployment on [Sepolia Etherscan](https://sepolia.etherscan.io/)
3. Ensure all prerequisites are met
