import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, ArrowUpRight, ArrowDownLeft } from "lucide-react";

interface Transaction {
  id: string;
  type: "transfer" | "mint" | "update";
  from: string;
  to: string;
  timestamp: string;
  status: "confirmed" | "pending";
  txHash: string;
}

interface TransactionHistoryProps {
  transactions: Transaction[];
}

const TransactionHistory = ({ transactions }: TransactionHistoryProps) => {
  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border">
      <div className="p-6">
        <h3 className="text-xl font-bold text-foreground mb-6">Transaction History</h3>
        
        <div className="space-y-4">
          {transactions.map((tx) => (
            <div 
              key={tx.id}
              className="flex items-center gap-4 p-4 rounded-lg bg-background/50 border border-border hover:border-primary/50 transition-all"
            >
              {/* Icon */}
              <div className={`p-2 rounded-lg ${
                tx.type === 'transfer' ? 'bg-primary/10 text-primary' :
                tx.type === 'mint' ? 'bg-secondary/10 text-secondary' :
                'bg-accent/10 text-accent'
              }`}>
                {tx.type === 'transfer' ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownLeft className="w-5 h-5" />}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-foreground capitalize">{tx.type}</span>
                  <Badge variant={tx.status === 'confirmed' ? 'default' : 'secondary'} className="text-xs">
                    {tx.status}
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground font-mono">
                  <span className="opacity-70">From:</span> {tx.from.slice(0, 8)}...{tx.from.slice(-6)}
                  {' → '}
                  <span className="opacity-70">To:</span> {tx.to.slice(0, 8)}...{tx.to.slice(-6)}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {tx.timestamp}
                </div>
              </div>

              {/* Link */}
              <a 
                href={`https://hashscan.io/mainnet/transaction/${tx.txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:text-primary-glow transition-colors"
              >
                <ExternalLink className="w-5 h-5" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default TransactionHistory;
