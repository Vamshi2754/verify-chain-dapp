# VerifyChain - Blockchain Product Verification System

A decentralized application (dApp) for verifying product authenticity using blockchain technology. This system helps combat counterfeit products by providing a transparent and immutable verification process.

## 🚀 Features

### For Product Owners
- **Product Submission**: Submit products for admin approval
- **Status Tracking**: Monitor product approval status (Processing/Approved/Rejected)
- **QR Code Generation**: Generate QR codes for approved products
- **Product Management**: View and manage all submitted products

### For Customers
- **Product Verification**: Verify product authenticity using Product ID or QR code
- **Real-time Results**: Get instant verification status from blockchain
- **Detailed Information**: View complete product details and verification history

### For Admins
- **Approval Workflow**: Review and approve/reject submitted products
- **Dashboard Analytics**: View system statistics and product counts
- **Product Management**: Manage all products across different statuses
- **Admin Controls**: Add/remove admins and authorize manufacturers

## 🛠️ Technology Stack

- **Frontend**: React + TypeScript + Vite
- **UI Framework**: Tailwind CSS + shadcn/ui
- **Blockchain**: Ethereum (Sepolia Testnet)
- **Smart Contract**: Solidity
- **Wallet Integration**: MetaMask + Ethers.js
- **Styling**: Custom cyberpunk theme with gradients

## 📋 Prerequisites

- Node.js (v16 or higher)
- MetaMask browser extension
- Sepolia testnet ETH for gas fees

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd verify-fake-product
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

## 🔧 Smart Contract Deployment

1. **Deploy to Remix IDE**
   - Go to [Remix IDE](https://remix.ethereum.org/)
   - Copy the `VerifyChain.sol` contract
   - Compile and deploy to Sepolia testnet
   - Copy the deployed contract address

2. **Update Contract Address**
   - Open `src/contractABI.js`
   - Update `CONTRACT_CONFIG.contractAddress` with your deployed address

## 🎯 Usage

### Product Owner Workflow
1. Connect MetaMask wallet
2. Navigate to "Product Owner" page
3. Fill in product details and submit
4. Wait for admin approval
5. Generate QR codes for approved products

### Customer Verification
1. Navigate to "Customer" page
2. Enter Product ID or scan QR code
3. View verification results instantly

### Admin Panel
1. Connect admin wallet
2. Navigate to "Admin Dashboard"
3. Review pending products
4. Approve or reject with reasons
5. Monitor system statistics

## 📱 QR Code Integration

The system generates QR codes that link directly to the verification page with the product ID pre-filled. Users can scan these codes to instantly verify product authenticity.

## 🔒 Security Features

- **Admin Approval**: All products require admin approval before going live
- **Blockchain Immutability**: All data is stored on the blockchain
- **Role-based Access**: Different permissions for owners, customers, and admins
- **Transparent Process**: All actions are recorded on the blockchain

## 🎨 UI/UX Features

- **Modern Design**: Cyberpunk-inspired theme with gradients
- **Responsive Layout**: Works on desktop and mobile devices
- **Real-time Updates**: Live status updates and notifications
- **Intuitive Navigation**: Easy-to-use interface for all user types

## 📊 Contract Functions

### Core Functions
- `submitProduct()` - Submit product for approval
- `approveProduct()` - Admin approves product
- `rejectProduct()` - Admin rejects product with reason
- `verifyProduct()` - Verify product authenticity
- `getProduct()` - Get product details

### Admin Functions
- `getProcessingProducts()` - Get pending products
- `getApprovedProducts()` - Get approved products
- `getRejectedProducts()` - Get rejected products
- `addAdmin()` - Add new admin
- `removeAdmin()` - Remove admin

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the documentation
- Review the smart contract code
- Test on Sepolia testnet first

## 🔮 Future Enhancements

- IPFS integration for product images
- Mobile app development
- Advanced analytics dashboard
- Multi-chain support
- API for third-party integrations
