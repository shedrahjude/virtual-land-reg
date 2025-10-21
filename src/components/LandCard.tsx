import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, User, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface LandCardProps {
  id: string;
  name: string;
  coordinates: string;
  owner: string;
  status: "available" | "owned" | "developed";
  price?: string;
  size: string;
  image?: string;
}

const LandCard = ({ id, name, coordinates, owner, status, price, size }: LandCardProps) => {
  const navigate = useNavigate();
  
  const statusColors = {
    available: "bg-secondary/20 text-secondary border-secondary/50",
    owned: "bg-primary/20 text-primary border-primary/50",
    developed: "bg-accent/20 text-accent border-accent/50"
  };

  return (
    <Card className="group relative overflow-hidden bg-card/50 backdrop-blur-sm border-border hover:border-primary/50 transition-all hover:shadow-[0_0_20px_hsl(var(--primary)/0.3)]">
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
      
      {/* Image/Grid Pattern */}
      <div className="relative h-48 bg-gradient-to-br from-primary/20 to-secondary/20 overflow-hidden">
        <div 
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px),
                             linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`,
            backgroundSize: '20px 20px'
          }}
        ></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-6xl font-bold text-primary/30">{id}</div>
        </div>
        <Badge className={`absolute top-3 right-3 ${statusColors[status]}`}>
          {status.toUpperCase()}
        </Badge>
      </div>

      {/* Content */}
      <div className="relative p-5 space-y-4">
        <div>
          <h3 className="text-xl font-bold text-foreground mb-1">{name}</h3>
          <div className="flex items-center text-sm text-muted-foreground">
            <MapPin className="w-4 h-4 mr-1" />
            {coordinates}
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Size</span>
            <span className="font-medium text-foreground">{size}</span>
          </div>
          {price && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Price</span>
              <span className="font-bold text-primary">{price} HBAR</span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Owner</span>
            <div className="flex items-center gap-1 text-foreground font-mono text-xs">
              <User className="w-3 h-3" />
              {owner.slice(0, 6)}...{owner.slice(-4)}
            </div>
          </div>
        </div>

        <Button 
          onClick={() => navigate(`/land/${id}`)}
          className="w-full bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground border border-primary/50 transition-all"
        >
          View Details
          <ExternalLink className="ml-2 w-4 h-4" />
        </Button>
      </div>
    </Card>
  );
};

export default LandCard;
