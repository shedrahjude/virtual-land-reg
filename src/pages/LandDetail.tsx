import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import TransactionHistory from "@/components/TransactionHistory";
import { ArrowLeft, MapPin, User, Calendar, Layers, ExternalLink, Send } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Transaction {
  id: string;
  transaction_type: string;
  from_address: string | null;
  to_address: string | null;
  timestamp: string;
  transaction_hash: string | null;
  amount: string | null;
}

interface LandParcel {
  id: string;
  land_id: string;
  name: string;
  coordinates: string;
  owner_address: string;
  status: string;
  size: string;
  price: string;
  description: string | null;
  nft_token_id: string | null;
  created_at: string;
}

const LandDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [land, setLand] = useState<LandParcel | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [offerDialogOpen, setOfferDialogOpen] = useState(false);
  const [offerAmount, setOfferAmount] = useState("");
  const [offerMessage, setOfferMessage] = useState("");

  useEffect(() => {
    fetchLandDetails();
  }, [id]);

  const fetchLandDetails = async () => {
    try {
      // Fetch land parcel
      const { data: landData, error: landError } = await supabase
        .from("land_parcels")
        .select("*")
        .eq("land_id", id)
        .single();

      if (landError) throw landError;
      setLand(landData);

      // Fetch transactions for this land
      const { data: txData, error: txError } = await supabase
        .from("transactions")
        .select("*")
        .eq("land_parcel_id", landData.id)
        .order("timestamp", { ascending: false });

      if (txError) throw txError;
      setTransactions(txData || []);
    } catch (error: any) {
      toast.error("Failed to load land details");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleMakeOffer = async () => {
    if (!offerAmount || !land) return;

    try {
      // In a real implementation, this would send a transaction via Hedera
      // For now, we'll just show a success message and create a transaction record
      const { error } = await supabase.from("transactions").insert({
        land_parcel_id: land.id,
        transaction_type: "offer",
        from_address: "0x0000000000000000000000000000000000000000", // Would be wallet address
        to_address: land.owner_address,
        amount: offerAmount,
        metadata: { message: offerMessage },
      });

      if (error) throw error;

      toast.success(`Offer of ${offerAmount} HBAR sent to owner`);
      setOfferDialogOpen(false);
      setOfferAmount("");
      setOfferMessage("");
      fetchLandDetails();
    } catch (error: any) {
      toast.error("Failed to send offer");
      console.error(error);
    }
  };

  const handleViewOnMirrorNode = () => {
    if (land?.nft_token_id) {
      window.open(`https://hashscan.io/mainnet/token/${land.nft_token_id}`, '_blank');
    } else {
      toast.info("No token ID available for this parcel");
    }
  };

  const getStatusBadge = (status: string) => {
    const statusColors = {
      available: "bg-secondary/20 text-secondary border-secondary/50",
      owned: "bg-primary/20 text-primary border-primary/50",
      developed: "bg-accent/20 text-accent border-accent/50",
    };
    return statusColors[status as keyof typeof statusColors] || statusColors.available;
  };

  const formatTransactions = transactions.map(tx => ({
    id: tx.id,
    type: tx.transaction_type as "mint" | "transfer" | "update",
    from: tx.from_address || "0x0000000000000000000000000000000000000000",
    to: tx.to_address || "0x0000000000000000000000000000000000000000",
    timestamp: new Date(tx.timestamp).toLocaleString(),
    status: "confirmed" as const,
    txHash: tx.transaction_hash || "",
  }));

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading land details...</p>
      </div>
    );
  }

  if (!land) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Land parcel not found</p>
          <Button onClick={() => navigate("/dashboard")}>Back to Dashboard</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/30 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate(-1)}
            className="text-foreground hover:text-primary"
          >
            <ArrowLeft className="mr-2 w-4 h-4" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Land Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hero Image */}
            <Card className="overflow-hidden bg-card/50 backdrop-blur-sm border-border">
              <div className="relative h-96 bg-gradient-to-br from-primary/30 to-secondary/30">
                <div 
                  className="absolute inset-0 opacity-40"
                  style={{
                    backgroundImage: `linear-gradient(hsl(var(--primary)) 2px, transparent 2px),
                                     linear-gradient(90deg, hsl(var(--primary)) 2px, transparent 2px)`,
                    backgroundSize: '30px 30px'
                  }}
                ></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-9xl font-bold text-primary/20">L001</div>
                </div>
                <Badge className="absolute top-6 right-6 bg-primary/90 text-primary-foreground">
                  {land.status.toUpperCase()}
                </Badge>
              </div>
              
              <div className="p-8 space-y-6">
                <div>
                  <h1 className="text-4xl font-bold text-foreground mb-2">{land.name}</h1>
                  <div className="flex items-center text-muted-foreground">
                    <MapPin className="w-5 h-5 mr-2" />
                    <span>Coordinates: {land.coordinates}</span>
                  </div>
                </div>

                {land.description && (
                  <p className="text-muted-foreground">{land.description}</p>
                )}

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Current Owner</p>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-primary" />
                      <p className="font-mono text-sm text-foreground">
                        {land.owner_address.slice(0, 6)}...{land.owner_address.slice(-5)}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Token ID</p>
                    <p className="font-mono text-sm text-foreground">{land.nft_token_id || "Not minted"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Created</p>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-secondary" />
                      <p className="text-sm text-foreground">
                        {new Date(land.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Land Size</p>
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-accent" />
                      <p className="text-sm text-foreground">{land.size}</p>
                    </div>
                  </div>
                </div>

                {land.status === "developed" && (
                  <div className="pt-4 space-y-3">
                    <h3 className="text-lg font-semibold text-foreground">Development Status</h3>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Foundation</span>
                        <Badge variant="default" className="bg-secondary/20 text-secondary border-secondary/50">Complete</Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Structure</span>
                        <Badge variant="default" className="bg-secondary/20 text-secondary border-secondary/50">Complete</Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Utilities</span>
                        <Badge variant="default" className="bg-primary/20 text-primary border-primary/50">In Progress</Badge>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Transaction History */}
            <TransactionHistory transactions={formatTransactions} />
          </div>

          {/* Right Column - Actions & Info */}
          <div className="space-y-6">
            <Card className="bg-card/50 backdrop-blur-sm border-border">
              <div className="p-6 space-y-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Current Value</p>
                  <p className="text-4xl font-bold text-primary">{land.price} HBAR</p>
                  <p className="text-sm text-secondary mt-1">Status: {land.status}</p>
                </div>

                <div className="space-y-3">
                  <Button 
                    onClick={() => setOfferDialogOpen(true)}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_15px_hsl(var(--primary)/0.4)]"
                  >
                    <Send className="mr-2 w-4 h-4" />
                    Make an Offer
                  </Button>
                  <Button 
                    onClick={handleViewOnMirrorNode}
                    variant="outline" 
                    className="w-full border-primary/50 text-foreground hover:bg-primary/10"
                  >
                    View on Mirror Node
                    <ExternalLink className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>

            <Card className="bg-card/50 backdrop-blur-sm border-border">
              <div className="p-6 space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Smart Contract</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Contract ID</span>
                    <span className="font-mono text-foreground">0.0.789012</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Network</span>
                    <Badge variant="secondary" className="bg-secondary/20 text-secondary border-secondary/50">Mainnet</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Standard</span>
                    <span className="font-mono text-foreground">HTS-721</span>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="bg-card/50 backdrop-blur-sm border-border">
              <div className="p-6 space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Neighboring Parcels</h3>
                <div className="space-y-2">
                  {["L002", "L008", "L015"].map((id) => (
                    <div key={id} className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-border hover:border-primary/50 transition-all cursor-pointer">
                      <span className="font-mono text-sm text-foreground">{id}</span>
                      <ArrowLeft className="w-4 h-4 text-primary rotate-180" />
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* Make Offer Dialog */}
      <Dialog open={offerDialogOpen} onOpenChange={setOfferDialogOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">Make an Offer</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Send an offer to the land owner at {land?.owner_address.slice(0, 6)}...{land?.owner_address.slice(-4)}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="offer-amount" className="text-foreground">Offer Amount (HBAR)</Label>
              <Input
                id="offer-amount"
                type="number"
                value={offerAmount}
                onChange={(e) => setOfferAmount(e.target.value)}
                placeholder="Enter amount in HBAR"
                className="bg-background border-border text-foreground"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="offer-message" className="text-foreground">Message (Optional)</Label>
              <Textarea
                id="offer-message"
                value={offerMessage}
                onChange={(e) => setOfferMessage(e.target.value)}
                placeholder="Add a message to the owner..."
                className="bg-background border-border text-foreground"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              onClick={handleMakeOffer}
              disabled={!offerAmount}
              className="bg-primary hover:bg-primary/90"
            >
              Send Offer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LandDetail;
