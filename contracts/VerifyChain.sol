// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title VerifyChain
 * @dev Smart contract for blockchain-based product authentication and verification
 * @dev Aligned with frontend requirements for fake product detection
 */
contract VerifyChain {
    // Product structure matching frontend expectations
    struct Product {
        string name;
        string description;
        string manufacturer;
        string batchId;
        string imageHash; // IPFS hash for product image
        address owner;
        uint256 createdAt;
        bool isActive;
        string[] metadata; // Additional product metadata
        ProductStatus status; // Processing, Approved, Rejected
        string adminNotes; // Admin notes for approval/rejection
    }

    // Product status enum
    enum ProductStatus {
        Processing, // 0 - Product submitted, waiting for admin approval
        Approved, // 1 - Admin approved, product is live
        Rejected // 2 - Admin rejected, product is not live
    }

    // Verification record structure
    struct Verification {
        address verifier;
        uint256 timestamp;
        string location; // Optional location data
        bool isAuthentic;
        string notes; // Additional verification notes
    }

    // State variables
    mapping(string => Product) public products; // productId => Product
    mapping(string => Verification[]) public verificationHistory; // productId => Verification[]
    mapping(address => string[]) public ownerProducts; // owner => productId[]
    mapping(address => bool) public authorizedManufacturers;
    mapping(address => bool) public admins; // Multiple admin support

    // Arrays for tracking products by status
    string[] public processingProducts;
    string[] public approvedProducts;
    string[] public rejectedProducts;

    address public superAdmin;
    uint256 public totalProducts;
    uint256 public totalVerifications;
    uint256 public totalVerifiedProducts;

    // Events matching frontend expectations
    event ProductSubmitted(
        string indexed productId,
        string name,
        string manufacturer,
        address indexed owner,
        uint256 createdAt
    );

    event ProductApproved(
        string indexed productId,
        address indexed admin,
        uint256 timestamp
    );

    event ProductRejected(
        string indexed productId,
        address indexed admin,
        string reason,
        uint256 timestamp
    );

    event ProductVerified(
        string indexed productId,
        address indexed verifier,
        bool isAuthentic,
        uint256 timestamp
    );

    event ProductUpdated(
        string indexed productId,
        address indexed owner,
        uint256 timestamp
    );

    event ProductDeactivated(
        string indexed productId,
        address indexed owner,
        uint256 timestamp
    );

    event ManufacturerAuthorized(
        address indexed manufacturer,
        bool authorized,
        uint256 timestamp
    );

    event AdminAdded(address indexed admin, uint256 timestamp);

    event AdminRemoved(address indexed admin, uint256 timestamp);

    // Modifiers
    modifier onlySuperAdmin() {
        require(
            msg.sender == superAdmin,
            "Only super admin can perform this action"
        );
        _;
    }

    modifier onlyAdmin() {
        require(
            admins[msg.sender] || msg.sender == superAdmin,
            "Only admin can perform this action"
        );
        _;
    }

    modifier onlyProductOwner(string memory productId) {
        require(
            products[productId].owner == msg.sender,
            "Only product owner can perform this action"
        );
        _;
    }

    modifier onlyAuthorizedManufacturer() {
        require(
            authorizedManufacturers[msg.sender] ||
                admins[msg.sender] ||
                msg.sender == superAdmin,
            "Only authorized manufacturers can register products"
        );
        _;
    }

    modifier productExists(string memory productId) {
        require(
            products[productId].owner != address(0),
            "Product does not exist"
        );
        _;
    }

    modifier productActive(string memory productId) {
        require(
            products[productId].status == ProductStatus.Approved,
            "Product is not approved"
        );
        _;
    }

    // Constructor
    constructor() {
        superAdmin = msg.sender;
        admins[msg.sender] = true;
        authorizedManufacturers[msg.sender] = true;
    }

    /**
     * @dev Submit a new product for admin approval
     * @param productId Unique identifier for the product
     * @param name Product name
     * @param description Product description
     * @param manufacturer Manufacturer name
     * @param batchId Batch identifier
     * @param imageHash IPFS hash of product image
     * @param metadata Additional metadata array
     */
    function submitProduct(
        string memory productId,
        string memory name,
        string memory description,
        string memory manufacturer,
        string memory batchId,
        string memory imageHash,
        string[] memory metadata
    ) external onlyAuthorizedManufacturer {
        require(
            products[productId].owner == address(0),
            "Product ID already exists"
        );
        require(bytes(productId).length > 0, "Product ID cannot be empty");
        require(bytes(name).length > 0, "Product name cannot be empty");
        require(bytes(manufacturer).length > 0, "Manufacturer cannot be empty");

        products[productId] = Product({
            name: name,
            description: description,
            manufacturer: manufacturer,
            batchId: batchId,
            imageHash: imageHash,
            owner: msg.sender,
            createdAt: block.timestamp,
            isActive: false,
            metadata: metadata,
            status: ProductStatus.Processing,
            adminNotes: ""
        });

        ownerProducts[msg.sender].push(productId);
        processingProducts.push(productId);
        totalProducts++;

        emit ProductSubmitted(
            productId,
            name,
            manufacturer,
            msg.sender,
            block.timestamp
        );
    }

    /**
     * @dev Approve a product (only admin)
     * @param productId Product identifier to approve
     */
    function approveProduct(
        string memory productId
    ) external onlyAdmin productExists(productId) {
        require(
            products[productId].status == ProductStatus.Processing,
            "Product is not in processing state"
        );

        products[productId].status = ProductStatus.Approved;
        products[productId].isActive = true;

        // Move from processing to approved array
        _removeFromArray(processingProducts, productId);
        approvedProducts.push(productId);

        emit ProductApproved(productId, msg.sender, block.timestamp);
    }

    /**
     * @dev Reject a product (only admin)
     * @param productId Product identifier to reject
     * @param reason Reason for rejection
     */
    function rejectProduct(
        string memory productId,
        string memory reason
    ) external onlyAdmin productExists(productId) {
        require(
            products[productId].status == ProductStatus.Processing,
            "Product is not in processing state"
        );

        products[productId].status = ProductStatus.Rejected;
        products[productId].isActive = false;
        products[productId].adminNotes = reason;

        // Move from processing to rejected array
        _removeFromArray(processingProducts, productId);
        rejectedProducts.push(productId);

        emit ProductRejected(productId, msg.sender, reason, block.timestamp);
    }

    /**
     * @dev Verify a product's authenticity (only approved products)
     * @param productId Product identifier to verify
     * @param location Optional location data
     * @param isAuthentic Whether the product is authentic
     * @param notes Additional verification notes
     */
    function verifyProduct(
        string memory productId,
        string memory location,
        bool isAuthentic,
        string memory notes
    ) external productExists(productId) productActive(productId) {
        verificationHistory[productId].push(
            Verification({
                verifier: msg.sender,
                timestamp: block.timestamp,
                location: location,
                isAuthentic: isAuthentic,
                notes: notes
            })
        );

        totalVerifications++;
        if (isAuthentic) {
            totalVerifiedProducts++;
        }

        emit ProductVerified(
            productId,
            msg.sender,
            isAuthentic,
            block.timestamp
        );
    }

    /**
     * @dev Update product metadata (only owner, only approved products)
     * @param productId Product identifier
     * @param metadata New metadata array
     */
    function updateProductMetadata(
        string memory productId,
        string[] memory metadata
    ) external onlyProductOwner(productId) productExists(productId) {
        require(
            products[productId].status == ProductStatus.Approved,
            "Can only update approved products"
        );
        products[productId].metadata = metadata;

        emit ProductUpdated(productId, msg.sender, block.timestamp);
    }

    /**
     * @dev Deactivate a product (only owner)
     * @param productId Product identifier to deactivate
     */
    function deactivateProduct(
        string memory productId
    ) external onlyProductOwner(productId) productExists(productId) {
        products[productId].isActive = false;

        emit ProductDeactivated(productId, msg.sender, block.timestamp);
    }

    /**
     * @dev Get product details (matches frontend getProduct function)
     * @param productId Product identifier
     * @return Product struct data
     */
    function getProduct(
        string memory productId
    )
        external
        view
        productExists(productId)
        returns (
            string memory name,
            string memory description,
            string memory manufacturer,
            string memory batchId,
            string memory imageHash,
            address owner,
            uint256 createdAt,
            bool isActive,
            string[] memory metadata,
            ProductStatus status,
            string memory adminNotes
        )
    {
        Product memory product = products[productId];
        return (
            product.name,
            product.description,
            product.manufacturer,
            product.batchId,
            product.imageHash,
            product.owner,
            product.createdAt,
            product.isActive,
            product.metadata,
            product.status,
            product.adminNotes
        );
    }

    /**
     * @dev Get all processing products for admin dashboard
     * @return Array of product IDs
     */
    function getProcessingProducts() external view returns (string[] memory) {
        return processingProducts;
    }

    /**
     * @dev Get all approved products
     * @return Array of product IDs
     */
    function getApprovedProducts() external view returns (string[] memory) {
        return approvedProducts;
    }

    /**
     * @dev Get all rejected products
     * @return Array of product IDs
     */
    function getRejectedProducts() external view returns (string[] memory) {
        return rejectedProducts;
    }

    /**
     * @dev Get products owned by an address
     * @param owner Owner address
     * @return Array of product IDs
     */
    function getOwnerProducts(
        address owner
    ) external view returns (string[] memory) {
        return ownerProducts[owner];
    }

    /**
     * @dev Get verification history for a product
     * @param productId Product identifier
     * @return Array of verification records
     */
    function getVerificationHistory(
        string memory productId
    ) external view productExists(productId) returns (Verification[] memory) {
        return verificationHistory[productId];
    }

    /**
     * @dev Get verification count for a product
     * @param productId Product identifier
     * @return Number of verifications
     */
    function getVerificationCount(
        string memory productId
    ) external view productExists(productId) returns (uint256) {
        return verificationHistory[productId].length;
    }

    /**
     * @dev Check if a manufacturer is authorized
     * @param manufacturer Manufacturer address
     * @return Authorization status
     */
    function isAuthorizedManufacturer(
        address manufacturer
    ) external view returns (bool) {
        return authorizedManufacturers[manufacturer];
    }

    /**
     * @dev Get contract statistics for admin dashboard
     * @return totalProducts Total number of registered products
     * @return totalVerifications Total number of verifications
     * @return totalVerifiedProducts Total number of verified products
     */
    function getContractStats()
        external
        view
        returns (uint256, uint256, uint256)
    {
        return (totalProducts, totalVerifications, totalVerifiedProducts);
    }

    // Admin functions

    /**
     * @dev Authorize or revoke manufacturer status (only admin)
     * @param manufacturer Manufacturer address
     * @param authorized Authorization status
     */
    function setManufacturerAuthorization(
        address manufacturer,
        bool authorized
    ) external onlyAdmin {
        authorizedManufacturers[manufacturer] = authorized;

        emit ManufacturerAuthorized(manufacturer, authorized, block.timestamp);
    }

    /**
     * @dev Add admin (only super admin)
     * @param newAdmin New admin address
     */
    function addAdmin(address newAdmin) external onlySuperAdmin {
        require(newAdmin != address(0), "Admin cannot be zero address");
        admins[newAdmin] = true;

        emit AdminAdded(newAdmin, block.timestamp);
    }

    /**
     * @dev Remove admin (only super admin)
     * @param admin Admin address to remove
     */
    function removeAdmin(address admin) external onlySuperAdmin {
        require(admin != superAdmin, "Cannot remove super admin");
        admins[admin] = false;

        emit AdminRemoved(admin, block.timestamp);
    }

    /**
     * @dev Transfer super admin rights (only current super admin)
     * @param newSuperAdmin New super admin address
     */
    function transferSuperAdminRights(
        address newSuperAdmin
    ) external onlySuperAdmin {
        require(
            newSuperAdmin != address(0),
            "New super admin cannot be zero address"
        );
        superAdmin = newSuperAdmin;
        admins[newSuperAdmin] = true;
    }

    /**
     * @dev Check if address is admin
     * @param addr Address to check
     * @return Admin status
     */
    function isAdmin(address addr) external view returns (bool) {
        return admins[addr] || addr == superAdmin;
    }

    // Helper function to remove item from array
    function _removeFromArray(
        string[] storage arr,
        string memory item
    ) internal {
        for (uint i = 0; i < arr.length; i++) {
            if (keccak256(bytes(arr[i])) == keccak256(bytes(item))) {
                arr[i] = arr[arr.length - 1];
                arr.pop();
                break;
            }
        }
    }
}
