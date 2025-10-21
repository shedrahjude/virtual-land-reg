import { Building, MapIcon, Coins, TrendingUp, LogOut, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import LandCard from "@/components/LandCard";
import StatsCard from "@/components/StatsCard";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useWallet } from "@/contexts/WalletContext";
import { CreateLandDialog } from "@/components/CreateLandDialog";
import { ManualWalletDialog } from "@/components/ManualWalletDialog";

interface LandParcel {
  id: string;
  land_id: string;
  name: string;
  coordinates: string;
  owner_address: string;
  status: "available" | "owned" | "developed";
  size: string;
  price: string;
  description: string | null;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const [lands, setLands] = useState<LandParcel[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const { accountId, isConnected, connectWallet, disconnectWallet, openHashPackDownload } = useWallet();

  useEffect(() => {
    // Check authentication
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    fetchLands();
  }, []);

  const fetchLands = async () => {
    try {
      const { data, error } = await supabase
        .from("land_parcels")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setLands(data as LandParcel[] || []);
    } catch (error: any) {
      toast.error("Failed to load land parcels");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out successfully");
    navigate("/auth");
  };

  const stats = {
    totalParcels: lands.length,
    totalValue: lands.reduce((sum, land) => sum + parseFloat(land.price.replace(/,/g, "")), 0),
    ownedParcels: lands.filter(l => l.status === "owned" || l.status === "developed").length,
    developedParcels: lands.filter(l => l.status === "developed").length,
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/30 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <Building className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Virtual Land Registry</h1>
                <p className="text-xs text-muted-foreground">Powered by Hedera</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {isConnected ? (
                <Button 
                  onClick={disconnectWallet}
                  variant="outline"
                  className="border-primary/50 text-foreground hover:bg-primary/10"
                >
                  <Wallet className="w-4 h-4 mr-2" />
                  {accountId?.slice(0, 8)}...
                </Button>
              ) : (
                <>
                  <Button 
                    onClick={connectWallet}
                    variant="outline"
                    className="border-primary/50 text-foreground hover:bg-primary/10"
                  >
                    <Wallet className="w-4 h-4 mr-2" />
                    Connect Wallet
                  </Button>
                  <ManualWalletDialog />
                  <Button 
                    onClick={openHashPackDownload}
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    Get HashPack
                  </Button>
                </>
              )}
              <Button 
                onClick={handleSignOut}
                variant="outline"
                className="border-border hover:bg-muted"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard 
            title="Total Land Parcels"
            value={stats.totalParcels.toString()}
            icon={MapIcon}
            trend={{ value: "12.5%", positive: true }}
          />
          <StatsCard 
            title="Total Value Locked"
            value={`${(stats.totalValue / 1000000).toFixed(1)}M`}
            icon={Coins}
            trend={{ value: "8.3%", positive: true }}
          />
          <StatsCard 
            title="Owned Parcels"
            value={stats.ownedParcels.toString()}
            icon={TrendingUp}
            trend={{ value: "15.2%", positive: true }}
          />
          <StatsCard 
            title="Developed Parcels"
            value={stats.developedParcels.toString()}
            icon={Building}
            trend={{ value: "23.1%", positive: true }}
          />
        </div>

        {/* Filters & Title */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">Available Land Parcels</h2>
            <p className="text-muted-foreground">Explore and acquire virtual land in the metaverse</p>
          </div>
          <CreateLandDialog onLandCreated={fetchLands} />
        </div>

        {/* Land Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <p className="text-muted-foreground col-span-full text-center py-12">Loading land parcels...</p>
          ) : lands.length === 0 ? (
            <p className="text-muted-foreground col-span-full text-center py-12">No land parcels found</p>
          ) : (
            lands.map((land) => (
              <LandCard 
                key={land.id} 
                id={land.land_id}
                name={land.name}
                coordinates={land.coordinates}
                owner={land.owner_address}
                status={land.status}
                size={land.size}
                price={land.price}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
