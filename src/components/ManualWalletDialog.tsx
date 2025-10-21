import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Wallet } from "lucide-react";
import { useWallet } from "@/contexts/WalletContext";

export const ManualWalletDialog = () => {
  const [open, setOpen] = useState(false);
  const [walletId, setWalletId] = useState("");
  const { connectManually } = useWallet();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (walletId.trim()) {
      connectManually(walletId.trim());
      setOpen(false);
      setWalletId("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-foreground"
        >
          <Wallet className="w-4 h-4 mr-2" />
          Enter Wallet ID
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Connect Wallet Manually</DialogTitle>
          <DialogDescription>
            Enter your HashPack wallet ID (e.g., 0.0.123456)
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="wallet-id">Wallet ID</Label>
            <Input
              id="wallet-id"
              placeholder="0.0.123456"
              value={walletId}
              onChange={(e) => setWalletId(e.target.value)}
              className="font-mono"
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!walletId.trim()}>
              Connect
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
