import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, QrCode, ArrowLeft, Shield, CheckCircle, XCircle, Clock } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useWallet } from "@/hooks/useWallet";

const Customer = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { account, contract, connectWallet } = useWallet();

  const [productId, setProductId] = useState("");
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [availableProducts, setAvailableProducts] = useState<string[]>([]);

  // Check for productId in URL params (from QR code)
  useEffect(() => {
    const urlProductId = searchParams.get('productId');
    if (urlProductId) {
      setProductId(urlProductId);
      handleVerify(urlProductId);
    }
  }, [searchParams]);

  // Check available products when contract is loaded
  useEffect(() => {
    if (contract && contract.target !== "0x0000000000000000000000000000000000000000") {
      checkAvailableProducts();
    }
  }, [contract]);

  const checkAvailableProducts = async () => {
    try {
      // Try to get approved products
      const approvedProducts = await contract.getApprovedProducts();
      console.log("Approved products:", approvedProducts);
      setAvailableProducts(approvedProducts);

      // Also check processing and rejected products for debugging
      try {
        const processingProducts = await contract.getProcessingProducts();
        const rejectedProducts = await contract.getRejectedProducts();
        console.log("Processing products:", processingProducts);
        console.log("Rejected products:", rejectedProducts);
      } catch (err) {
        console.log("Could not fetch other product lists:", err);
      }
    } catch (err) {
      console.log("Could not fetch approved products:", err);
      setAvailableProducts([]);
    }
  };

  const checkProductStatus = async (productId: string) => {
    try {
      const productDetails = await contract.getProduct(productId);
      const status = Number(productDetails[9]);
      console.log(`Product ${productId} status:`, status);
      return status;
    } catch (err) {
      console.log(`Could not check status for product ${productId}:`, err);
      return -1;
    }
  };

  const handleVerify = async (id?: string) => {
    const productToVerify = id || productId;

    if (!productToVerify.trim()) {
      setError("Please enter a Product ID");
      return;
    }

    if (!contract) {
      setError("Please connect your wallet to verify products");
      return;
    }

    // Check if contract address is set properly
    if (contract.target === "0x0000000000000000000000000000000000000000") {
      setError("Contract not deployed. Please deploy the contract and update the address.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setVerificationResult(null);

    try {
      console.log("Attempting to verify product:", productToVerify);
      console.log("Contract address:", contract.target);

      // Try to get product from blockchain
      const productDetails = await contract.getProduct(productToVerify);
      console.log("Product details received:", productDetails);
      console.log("Product status (raw):", productDetails[9]);
      console.log("Product status type:", typeof productDetails[9]);

      // Check if product exists (name is not empty)
      if (!productDetails[0] || productDetails[0] === "") {
        setError("Product not found. Please check the Product ID.");
        return;
      }

      // Check if product is approved (status === 1)
      // Handle both BigNumber and number types
      const status = Number(productDetails[9]);
      console.log("Product status (converted):", status);

      if (status !== 1) {
        let statusText = "unknown";
        if (status === 0) statusText = "processing";
        else if (status === 1) statusText = "approved";
        else if (status === 2) statusText = "rejected";

        setError(`Product found but status is: ${statusText} (${status}). Only approved products can be verified.`);
        return;
      }

      setVerificationResult({
        id: productToVerify,
        name: productDetails[0],
        description: productDetails[1],
        manufacturer: productDetails[2],
        batchId: productDetails[3],
        imageHash: productDetails[4],
        owner: productDetails[5],
        createdAt: new Date(Number(productDetails[6]) * 1000).toLocaleDateString(),
        isActive: productDetails[7],
        metadata: productDetails[8],
        status: status === 1 ? "verified" : "inactive",
        verifiedDate: new Date(Number(productDetails[6]) * 1000).toLocaleDateString(),
        blockchain: contract.target
      });

      console.log("Verification successful:", productDetails[0]);
    } catch (err: any) {
      console.error("Verification failed:", err);

      if (err.message.includes("could not decode result")) {
        setError("Product not found. Please check the Product ID.");
      } else if (err.message.includes("invalid ENS name")) {
        setError("Contract not deployed. Please deploy the contract and update the address.");
      } else if (err.message.includes("execution reverted")) {
        setError("Product not found or contract error. Please check the Product ID.");
      } else {
        setError(`Verification failed: ${err.message}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "verified":
        return <CheckCircle className="w-8 h-8 text-green-400" />;
      case "inactive":
        return <XCircle className="w-8 h-8 text-red-400" />;
      default:
        return <Clock className="w-8 h-8 text-yellow-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "verified":
        return "text-green-400";
      case "inactive":
        return "text-red-400";
      default:
        return "text-yellow-400";
    }
  };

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
            Product Verification
          </h1>
          <p className="text-muted-foreground">
            Verify product authenticity using blockchain technology
          </p>

          {/* Wallet Connection */}
          <div className="mt-4">
            {account ? (
              <p className="text-green-500 font-semibold">
                ✅ Connected: {account.slice(0, 6)}...{account.slice(-4)}
              </p>
            ) : (
              <Button variant="cyber" onClick={connectWallet} className="mt-2">
                Connect Wallet
              </Button>
            )}
          </div>
        </div>

        <div className="max-w-2xl mx-auto space-y-8">
          <Card className="p-8 bg-gradient-card border border-primary/20 shadow-card">
            <h3 className="text-xl font-semibold text-foreground mb-6">Verify Product</h3>

            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="productId">Product ID</Label>
                <Input
                  id="productId"
                  type="text"
                  placeholder="Enter Product ID (e.g., PROD-001)"
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="bg-secondary border-primary/20"
                />
              </div>

              {/* Available Products for Testing */}
              {availableProducts.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Available Products for Testing:</Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={checkAvailableProducts}
                      className="text-xs"
                    >
                      Refresh
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {availableProducts.map((productId) => (
                      <Button
                        key={productId}
                        variant="outline"
                        size="sm"
                        onClick={() => setProductId(productId)}
                        className="text-xs"
                      >
                        {productId}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Debug Section */}
              {contract && contract.target !== "0x0000000000000000000000000000000000000000" && (
                <div className="space-y-2">
                  <Label>Debug Tools:</Label>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => checkProductStatus(productId)}
                      className="text-xs"
                      disabled={!productId.trim()}
                    >
                      Check Status
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={checkAvailableProducts}
                      className="text-xs"
                    >
                      Check All Products
                    </Button>
                  </div>
                </div>
              )}

              {/* No Products Message */}
              {contract && contract.target !== "0x0000000000000000000000000000000000000000" && availableProducts.length === 0 && (
                <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <p className="text-sm text-yellow-400">
                    No approved products found. Products need to be submitted and approved by admin first.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Button
                  variant="cyber"
                  size="lg"
                  onClick={() => handleVerify()}
                  disabled={!productId.trim() || isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center">
                      <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
                      Verifying...
                    </div>
                  ) : (
                    <>
                      <Search className="w-5 h-5 mr-2" />
                      Verify Product
                    </>
                  )}
                </Button>

                <Button variant="hero" size="lg">
                  <QrCode className="w-5 h-5 mr-2" />
                  Scan QR Code
                </Button>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                  <p className="text-sm text-destructive">{error}</p>
                </div>
              )}
            </div>
          </Card>

          {verificationResult && (
            <Card className="p-8 bg-gradient-card border border-green-500/20 shadow-cyber">
              <div className="text-center mb-6">
                <div className="w-16 h-16 mx-auto bg-green-500/20 rounded-full flex items-center justify-center mb-4">
                  {getStatusIcon(verificationResult.status)}
                </div>
                <h3 className={`text-xl font-semibold mb-2 ${getStatusColor(verificationResult.status)}`}>
                  {verificationResult.status === "verified" ? "Product Verified!" : "Product Status"}
                </h3>
                <p className="text-muted-foreground">
                  {verificationResult.status === "verified"
                    ? "This product is authentic and verified on the blockchain"
                    : "Product verification status from blockchain"
                  }
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Product ID</p>
                    <p className="font-semibold text-foreground">{verificationResult.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Manufacturer</p>
                    <p className="font-semibold text-foreground">{verificationResult.manufacturer || verificationResult.company}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Product Name</p>
                  <p className="font-semibold text-foreground">{verificationResult.name}</p>
                </div>

                {verificationResult.description && (
                  <div>
                    <p className="text-sm text-muted-foreground">Description</p>
                    <p className="font-semibold text-foreground">{verificationResult.description}</p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Verified Date</p>
                    <p className="font-semibold text-foreground">{verificationResult.verifiedDate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Blockchain Hash</p>
                    <p className="font-mono text-sm text-primary">{verificationResult.blockchain}</p>
                  </div>
                </div>

                {verificationResult.batchId && (
                  <div>
                    <p className="text-sm text-muted-foreground">Batch ID</p>
                    <p className="font-semibold text-foreground">{verificationResult.batchId}</p>
                  </div>
                )}

                {verificationResult.metadata && verificationResult.metadata.length > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground">Metadata</p>
                    <div className="flex flex-wrap gap-2">
                      {verificationResult.metadata.map((item: string, idx: number) => (
                        <span key={idx} className="px-2 py-1 bg-primary/20 rounded text-xs">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-center pt-4">
                  <div className="flex items-center space-x-2 text-green-400">
                    <Shield className="w-4 h-4" />
                    <span className="text-sm">Secured by blockchain technology</span>
                  </div>
                </div>
              </div>
            </Card>
          )}

          <Card className="p-8 bg-gradient-card border border-primary/20 shadow-card">
            <h3 className="text-xl font-semibold text-foreground mb-4">How It Works</h3>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-xs font-bold text-primary-foreground">1</div>
                <div>
                  <p className="font-medium text-foreground">Enter Product ID</p>
                  <p className="text-sm text-muted-foreground">Input the unique product identifier or scan the QR code</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-xs font-bold text-primary-foreground">2</div>
                <div>
                  <p className="font-medium text-foreground">Blockchain Verification</p>
                  <p className="text-sm text-muted-foreground">System checks the product against immutable blockchain records</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-xs font-bold text-primary-foreground">3</div>
                <div>
                  <p className="font-medium text-foreground">Instant Results</p>
                  <p className="text-sm text-muted-foreground">Get immediate verification status and product details</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Customer;