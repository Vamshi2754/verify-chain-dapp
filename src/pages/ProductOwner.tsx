import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { finalABI, CONTRACT_CONFIG } from "../contractABI";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Package, QrCode, TrendingUp, ArrowLeft, Eye, Download } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useWallet } from "@/hooks/useWallet";
import { Badge } from "@/components/ui/badge";

const ProductOwner = () => {
  const navigate = useNavigate();
  const { account, contract, connectWallet } = useWallet();

  // --- State for product form ---
  const [productId, setProductId] = useState("");
  const [productName, setProductName] = useState("");
  const [productDesc, setProductDesc] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [batchId, setBatchId] = useState("");
  const [imageHash, setImageHash] = useState("");
  const [metadata, setMetadata] = useState("");

  // --- State for blockchain data ---
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showProductDetails, setShowProductDetails] = useState(false);
  const [generatedQR, setGeneratedQR] = useState<string | null>(null);

  // --- Upload Product ---
  const uploadProduct = async () => {
    if (!contract) {
      alert("Please connect your wallet first!");
      return;
    }

    // Check if contract address is set properly
    if (contract.target === "0x0000000000000000000000000000000000000000") {
      alert("❌ Contract not deployed. Please deploy the contract and update the address in contractABI.js");
      return;
    }

    if (!productId || !productName || !productDesc || !manufacturer) {
      alert("Please fill in all required fields!");
      return;
    }

    try {
      // Convert metadata string to array
      const metadataArray = metadata ? metadata.split(',').map(item => item.trim()) : [];

      console.log("Calling submitProduct with params:", {
        productId,
        productName,
        productDesc,
        manufacturer,
        batchId: batchId || "",
        imageHash: imageHash || "",
        metadataArray
      });

      const tx = await contract.submitProduct(
        productId,
        productName,
        productDesc,
        manufacturer,
        batchId || "",
        imageHash || "",
        metadataArray
      );
      await tx.wait();
      alert("✅ Product submitted for admin approval!");

      // Clear form
      setProductId("");
      setProductName("");
      setProductDesc("");
      setManufacturer("");
      setBatchId("");
      setImageHash("");
      setMetadata("");

      fetchProducts(); // refresh list
    } catch (err: any) {
      console.error("Upload failed:", err);

      // Better error messages
      if (err.message.includes("no matching fragment")) {
        alert("❌ Contract ABI mismatch. Please check if the contract is deployed correctly.");
      } else if (err.message.includes("insufficient funds")) {
        alert("❌ Insufficient funds for gas fees. Please add more ETH to your wallet.");
      } else if (err.message.includes("user rejected")) {
        alert("❌ Transaction was rejected by user.");
      } else if (err.message.includes("missing revert data")) {
        alert("❌ Contract function not found. Please deploy the updated contract.");
      } else if (err.message.includes("invalid ENS name")) {
        alert("❌ Contract address not set. Please deploy the contract and update the address.");
      } else {
        alert(`❌ Upload failed: ${err.message}`);
      }
    }
  };

  // --- Fetch Products ---
  const fetchProducts = async () => {
    if (!contract) return;
    try {
      const productList = await contract.getOwnerProducts(account);
      const productsWithDetails = [];

      for (const productId of productList) {
        try {
          const productDetails = await contract.getProduct(productId);
          productsWithDetails.push({
            id: productId,
            name: productDetails[0],
            description: productDetails[1],
            manufacturer: productDetails[2],
            batchId: productDetails[3],
            imageHash: productDetails[4],
            owner: productDetails[5],
            createdAt: new Date(Number(productDetails[6]) * 1000).toLocaleDateString(),
            isActive: productDetails[7],
            metadata: productDetails[8],
            status: productDetails[9], // 0=Processing, 1=Approved, 2=Rejected
            adminNotes: productDetails[10]
          });
        } catch (err) {
          console.error(`Failed to fetch details for product ${productId}:`, err);
        }
      }

      setProducts(productsWithDetails);
    } catch (err) {
      console.error("Fetching products failed:", err);
    }
  };

  // --- View Product Details ---
  const viewProductDetails = async (productId: string) => {
    if (!contract) return;

    try {
      const productDetails = await contract.getProduct(productId);
      setSelectedProduct({
        id: productId,
        name: productDetails[0],
        description: productDetails[1],
        manufacturer: productDetails[2],
        batchId: productDetails[3],
        imageHash: productDetails[4],
        owner: productDetails[5],
        createdAt: new Date(Number(productDetails[6]) * 1000).toLocaleDateString(),
        isActive: productDetails[7],
        metadata: productDetails[8]
      });
      setShowProductDetails(true);
    } catch (err) {
      console.error("Failed to fetch product details:", err);
      alert("Failed to fetch product details");
    }
  };

  // --- Generate QR Code ---
  const generateQRCode = (productId: string) => {
    // Create QR code data with product verification URL
    const qrData = `${window.location.origin}/customer?productId=${productId}`;

    // For now, we'll create a simple QR code using a service
    // In production, you'd want to use a proper QR library like qrcode.react
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}`;

    setGeneratedQR(qrUrl);

    // Open QR code in new window
    window.open(qrUrl, '_blank');
  };

  // --- Download QR Code ---
  const downloadQRCode = (productId: string) => {
    const qrData = `${window.location.origin}/customer?productId=${productId}`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(qrData)}`;

    // Create download link
    const link = document.createElement('a');
    link.href = qrUrl;
    link.download = `qr-${productId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Auto fetch when contract is ready
  useEffect(() => {
    if (contract && account) {
      fetchProducts();
    }
  }, [contract, account]);

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
          <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-4">
            Product Owner Dashboard
          </h1>
          <p className="text-muted-foreground">
            Manage your products and track their verification status
          </p>

          {/* Wallet Connection */}
          <div className="mt-4">
            {account ? (
              <p className="text-green-500 font-semibold">
                ✅ Connected: {account}
              </p>
            ) : (
              <Button variant="cyber" onClick={connectWallet}>
                Connect Wallet
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 bg-gradient-card border border-primary/20 shadow-card">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Products</p>
                <p className="text-2xl font-bold text-foreground">
                  {products.length}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-card border border-primary/20 shadow-card">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <QrCode className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">QR Codes Generated</p>
                <p className="text-2xl font-bold text-foreground">{products.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-card border border-primary/20 shadow-card">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Verifications</p>
                <p className="text-2xl font-bold text-foreground">0</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="p-8 bg-gradient-card border border-primary/20 shadow-card">
            <h3 className="text-xl font-semibold text-foreground mb-4">
              Upload New Product
            </h3>
            <p className="text-muted-foreground mb-6">
              Add a new product to the blockchain verification system
            </p>

            {/* Form Inputs */}
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Product ID (e.g., PROD-001)"
                className="w-full p-3 rounded border bg-secondary border-primary/20"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
              />
              <input
                type="text"
                placeholder="Product Name"
                className="w-full p-3 rounded border bg-secondary border-primary/20"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />
              <textarea
                placeholder="Product Description"
                className="w-full p-3 rounded border bg-secondary border-primary/20"
                value={productDesc}
                onChange={(e) => setProductDesc(e.target.value)}
              />
              <input
                type="text"
                placeholder="Manufacturer"
                className="w-full p-3 rounded border bg-secondary border-primary/20"
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
              />
              <input
                type="text"
                placeholder="Batch ID (optional)"
                className="w-full p-3 rounded border bg-secondary border-primary/20"
                value={batchId}
                onChange={(e) => setBatchId(e.target.value)}
              />
              <input
                type="text"
                placeholder="Image Hash/IPFS (optional)"
                className="w-full p-3 rounded border bg-secondary border-primary/20"
                value={imageHash}
                onChange={(e) => setImageHash(e.target.value)}
              />
              <input
                type="text"
                placeholder="Metadata (comma-separated, optional)"
                className="w-full p-3 rounded border bg-secondary border-primary/20"
                value={metadata}
                onChange={(e) => setMetadata(e.target.value)}
              />
            </div>

            <Button
              variant="cyber"
              size="lg"
              className="w-full mt-6"
              onClick={uploadProduct}
            >
              <Package className="w-5 h-5 mr-2" />
              Upload Product
            </Button>
          </Card>

          <Card className="p-8 bg-gradient-card border border-primary/20 shadow-card">
            <h3 className="text-xl font-semibold text-foreground mb-4">
              Quick Actions
            </h3>
            <p className="text-muted-foreground mb-6">
              Generate QR codes and manage your products
            </p>

            <div className="space-y-4">
              <Button
                variant="hero"
                size="lg"
                className="w-full"
                onClick={() => {
                  if (products.length > 0) {
                    generateQRCode(products[0]);
                  } else {
                    alert("No products available. Upload a product first!");
                  }
                }}
              >
                <QrCode className="w-5 h-5 mr-2" />
                Generate Sample QR Code
              </Button>

              <Button
                variant="outline"
                size="lg"
                className="w-full"
                onClick={() => navigate("/customer")}
              >
                <Eye className="w-5 h-5 mr-2" />
                Test Product Verification
              </Button>
            </div>
          </Card>
        </div>

        <Card className="mt-8 bg-gradient-card border border-primary/20 shadow-card">
          <div className="p-6 border-b border-primary/20">
            <h3 className="text-xl font-semibold text-foreground">
              Your Products
            </h3>
          </div>
          <div className="p-6">
            {products.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No products uploaded yet. Upload your first product to get started!
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map((product: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-4 rounded bg-white/5 border border-primary/20 hover:bg-white/10 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-foreground">{product.name || `Product ID: ${product.id}`}</h4>
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => viewProductDetails(product.id)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        {product.status === 1 && ( // Approved
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => generateQRCode(product.id)}
                            >
                              <QrCode className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => downloadQRCode(product.id)}
                            >
                              <Download className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="mb-3">
                      {product.status === 0 && (
                        <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                          Processing
                        </Badge>
                      )}
                      {product.status === 1 && (
                        <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                          Approved
                        </Badge>
                      )}
                      {product.status === 2 && (
                        <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
                          Rejected
                        </Badge>
                      )}
                    </div>

                    <p className="text-muted-foreground text-sm">
                      {product.description || "Click to view details"}
                    </p>

                    {product.status === 2 && product.adminNotes && (
                      <p className="text-red-400 text-xs mt-2">
                        Reason: {product.adminNotes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Product Details Modal */}
        {showProductDetails && selectedProduct && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="p-6 bg-gradient-card border border-primary/20 shadow-card max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-foreground">Product Details</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowProductDetails(false)}
                >
                  ✕
                </Button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Product ID</p>
                  <p className="font-semibold text-foreground">{selectedProduct.id}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Name</p>
                  <p className="font-semibold text-foreground">{selectedProduct.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Description</p>
                  <p className="font-semibold text-foreground">{selectedProduct.description}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Manufacturer</p>
                  <p className="font-semibold text-foreground">{selectedProduct.manufacturer}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Batch ID</p>
                  <p className="font-semibold text-foreground">{selectedProduct.batchId || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Created Date</p>
                  <p className="font-semibold text-foreground">{selectedProduct.createdAt}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className={`font-semibold ${selectedProduct.isActive ? 'text-green-400' : 'text-red-400'}`}>
                    {selectedProduct.isActive ? 'Active' : 'Inactive'}
                  </p>
                </div>
                {selectedProduct.metadata && selectedProduct.metadata.length > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground">Metadata</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedProduct.metadata.map((item: string, idx: number) => (
                        <span key={idx} className="px-2 py-1 bg-primary/20 rounded text-xs">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex space-x-3 mt-6">
                <Button
                  variant="cyber"
                  onClick={() => generateQRCode(selectedProduct.id)}
                >
                  <QrCode className="w-4 h-4 mr-2" />
                  Generate QR Code
                </Button>
                <Button
                  variant="outline"
                  onClick={() => downloadQRCode(selectedProduct.id)}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download QR
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setShowProductDetails(false)}
                >
                  Close
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductOwner;
