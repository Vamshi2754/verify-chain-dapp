import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  Package,
  Users,
  Activity,
  Eye,
  ArrowLeft,
  AlertCircle
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useWallet } from "@/hooks/useWallet";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { account, contract, connectWallet } = useWallet();

  const [processingProducts, setProcessingProducts] = useState<any[]>([]);
  const [approvedProducts, setApprovedProducts] = useState<any[]>([]);
  const [rejectedProducts, setRejectedProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showProductDetails, setShowProductDetails] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalVerifications: 0,
    totalVerifiedProducts: 0,
    processingCount: 0,
    approvedCount: 0,
    rejectedCount: 0
  });

  // Fetch all products and stats
  const fetchAdminData = async () => {
    if (!contract) return;

    setIsLoading(true);
    try {
      // Get contract stats
      const contractStats = await contract.getContractStats();
      setStats({
        totalProducts: Number(contractStats[0]),
        totalVerifications: Number(contractStats[1]),
        totalVerifiedProducts: Number(contractStats[2]),
        processingCount: 0,
        approvedCount: 0,
        rejectedCount: 0
      });

      // Get processing products
      const processingIds = await contract.getProcessingProducts();
      const processingWithDetails = [];
      for (const productId of processingIds) {
        try {
          const details = await contract.getProduct(productId);
          processingWithDetails.push({
            id: productId,
            name: details[0],
            description: details[1],
            manufacturer: details[2],
            batchId: details[3],
            imageHash: details[4],
            owner: details[5],
            createdAt: new Date(Number(details[6]) * 1000).toLocaleDateString(),
            isActive: details[7],
            metadata: details[8],
            status: details[9],
            adminNotes: details[10]
          });
        } catch (err) {
          console.error(`Failed to fetch processing product ${productId}:`, err);
        }
      }
      setProcessingProducts(processingWithDetails);
      setStats(prev => ({ ...prev, processingCount: processingWithDetails.length }));

      // Get approved products
      const approvedIds = await contract.getApprovedProducts();
      const approvedWithDetails = [];
      for (const productId of approvedIds) {
        try {
          const details = await contract.getProduct(productId);
          approvedWithDetails.push({
            id: productId,
            name: details[0],
            description: details[1],
            manufacturer: details[2],
            batchId: details[3],
            imageHash: details[4],
            owner: details[5],
            createdAt: new Date(Number(details[6]) * 1000).toLocaleDateString(),
            isActive: details[7],
            metadata: details[8],
            status: details[9],
            adminNotes: details[10]
          });
        } catch (err) {
          console.error(`Failed to fetch approved product ${productId}:`, err);
        }
      }
      setApprovedProducts(approvedWithDetails);
      setStats(prev => ({ ...prev, approvedCount: approvedWithDetails.length }));

      // Get rejected products
      const rejectedIds = await contract.getRejectedProducts();
      const rejectedWithDetails = [];
      for (const productId of rejectedIds) {
        try {
          const details = await contract.getProduct(productId);
          rejectedWithDetails.push({
            id: productId,
            name: details[0],
            description: details[1],
            manufacturer: details[2],
            batchId: details[3],
            imageHash: details[4],
            owner: details[5],
            createdAt: new Date(Number(details[6]) * 1000).toLocaleDateString(),
            isActive: details[7],
            metadata: details[8],
            status: details[9],
            adminNotes: details[10]
          });
        } catch (err) {
          console.error(`Failed to fetch rejected product ${productId}:`, err);
        }
      }
      setRejectedProducts(rejectedWithDetails);
      setStats(prev => ({ ...prev, rejectedCount: rejectedWithDetails.length }));

    } catch (err) {
      console.error("Failed to fetch admin data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Approve product
  const approveProduct = async (productId: string) => {
    if (!contract) return;

    try {
      const tx = await contract.approveProduct(productId);
      await tx.wait();
      alert("✅ Product approved successfully!");
      fetchAdminData(); // Refresh data
    } catch (err: any) {
      console.error("Failed to approve product:", err);
      alert(`❌ Failed to approve product: ${err.message}`);
    }
  };

  // Reject product
  const rejectProduct = async (productId: string) => {
    if (!contract) return;

    if (!rejectionReason.trim()) {
      alert("Please provide a reason for rejection");
      return;
    }

    try {
      const tx = await contract.rejectProduct(productId, rejectionReason);
      await tx.wait();
      alert("✅ Product rejected successfully!");
      setRejectionReason("");
      setShowRejectModal(false);
      fetchAdminData(); // Refresh data
    } catch (err: any) {
      console.error("Failed to reject product:", err);
      alert(`❌ Failed to reject product: ${err.message}`);
    }
  };

  // View product details
  const viewProductDetails = (product: any) => {
    setSelectedProduct(product);
    setShowProductDetails(true);
  };

  useEffect(() => {
    if (contract && account) {
      fetchAdminData();
    }
  }, [contract, account]);

  const statsData = [
    { label: "Total Products", value: stats.totalProducts, icon: Package, color: "text-blue-400" },
    { label: "Processing", value: stats.processingCount, icon: Clock, color: "text-yellow-400" },
    { label: "Approved", value: stats.approvedCount, icon: CheckCircle, color: "text-green-400" },
    { label: "Rejected", value: stats.rejectedCount, icon: XCircle, color: "text-red-400" }
  ];

  return (
    <div className="min-h-screen bg-gradient-hero">
      <header className="bg-gradient-card border-b border-primary/20 shadow-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center shadow-cyber">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold text-foreground">VerifyChain Admin Panel</h1>
          </div>
          <div className="flex items-center space-x-3">
            {account ? (
              <p className="text-green-500 font-semibold text-sm">
                ✅ Admin: {account.slice(0, 6)}...{account.slice(-4)}
              </p>
            ) : (
              <Button variant="cyber" onClick={connectWallet}>
                Connect Wallet
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => navigate("/")}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Admin Dashboard</h2>
          <p className="text-muted-foreground">Manage product verifications and monitor system activity</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsData.map((stat, index) => (
            <Card key={index} className="p-6 bg-gradient-card border border-primary/20 shadow-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                </div>
                <stat.icon className={`w-8 h-8 ${stat.color}`} />
              </div>
            </Card>
          ))}
        </div>

        {/* Processing Products */}
        <Card className="bg-gradient-card border border-primary/20 shadow-card mb-8">
          <div className="p-6 border-b border-primary/20">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-foreground">Pending Approvals</h3>
              <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-400">
                {processingProducts.length} Pending
              </Badge>
            </div>
          </div>

          <div className="divide-y divide-primary/10">
            {processingProducts.length === 0 ? (
              <div className="p-6 text-center">
                <Clock className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No products pending approval</p>
              </div>
            ) : (
              processingProducts.map((product) => (
                <div key={product.id} className="p-6 hover:bg-secondary/20 transition-colors">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-foreground">{product.name}</h4>
                      <p className="text-sm text-muted-foreground">{product.manufacturer}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Submitted: {product.createdAt}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge className="bg-primary/20 text-primary border-primary/30">
                        {product.id}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <Button
                      variant="cyber"
                      size="sm"
                      onClick={() => approveProduct(product.id)}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Approve
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        setSelectedProduct(product);
                        setShowRejectModal(true);
                      }}
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Reject
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => viewProductDetails(product)}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Approved Products */}
        <Card className="bg-gradient-card border border-primary/20 shadow-card mb-8">
          <div className="p-6 border-b border-primary/20">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-foreground">Approved Products</h3>
              <Badge variant="secondary" className="bg-green-500/20 text-green-400">
                {approvedProducts.length} Approved
              </Badge>
            </div>
          </div>

          <div className="divide-y divide-primary/10">
            {approvedProducts.length === 0 ? (
              <div className="p-6 text-center">
                <CheckCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No approved products yet</p>
              </div>
            ) : (
              approvedProducts.map((product) => (
                <div key={product.id} className="p-6 hover:bg-secondary/20 transition-colors">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-foreground">{product.name}</h4>
                      <p className="text-sm text-muted-foreground">{product.manufacturer}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Approved: {product.createdAt}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                        {product.id}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => viewProductDetails(product)}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Rejected Products */}
        <Card className="bg-gradient-card border border-primary/20 shadow-card">
          <div className="p-6 border-b border-primary/20">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-foreground">Rejected Products</h3>
              <Badge variant="secondary" className="bg-red-500/20 text-red-400">
                {rejectedProducts.length} Rejected
              </Badge>
            </div>
          </div>

          <div className="divide-y divide-primary/10">
            {rejectedProducts.length === 0 ? (
              <div className="p-6 text-center">
                <XCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No rejected products</p>
              </div>
            ) : (
              rejectedProducts.map((product) => (
                <div key={product.id} className="p-6 hover:bg-secondary/20 transition-colors">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-foreground">{product.name}</h4>
                      <p className="text-sm text-muted-foreground">{product.manufacturer}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Rejected: {product.createdAt}
                      </p>
                      {product.adminNotes && (
                        <p className="text-xs text-red-400 mt-1">
                          Reason: {product.adminNotes}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
                        {product.id}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => viewProductDetails(product)}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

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
                <div className="flex items-center space-x-2">
                  {selectedProduct.status === 0 && (
                    <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                      Processing
                    </Badge>
                  )}
                  {selectedProduct.status === 1 && (
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                      Approved
                    </Badge>
                  )}
                  {selectedProduct.status === 2 && (
                    <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
                      Rejected
                    </Badge>
                  )}
                </div>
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
                variant="ghost"
                onClick={() => setShowProductDetails(false)}
              >
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="p-6 bg-gradient-card border border-primary/20 shadow-card max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-foreground">Reject Product</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowRejectModal(false)}
              >
                ✕
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-2">
                  Rejecting: <span className="font-semibold">{selectedProduct.name}</span>
                </p>
                <Label htmlFor="rejectionReason">Reason for Rejection</Label>
                <Textarea
                  id="rejectionReason"
                  placeholder="Enter reason for rejection..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="bg-secondary border-primary/20"
                />
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <Button
                variant="destructive"
                onClick={() => rejectProduct(selectedProduct.id)}
              >
                <XCircle className="w-4 h-4 mr-2" />
                Reject Product
              </Button>
              <Button
                variant="ghost"
                onClick={() => setShowRejectModal(false)}
              >
                Cancel
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;