import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface CreateLandDialogProps {
  onLandCreated: () => void;
}

export const CreateLandDialog = ({ onLandCreated }: CreateLandDialogProps) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    land_id: "",
    name: "",
    coordinates: "",
    size: "",
    price: "",
    description: "",
    owner_address: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.from("land_parcels").insert({
        land_id: formData.land_id,
        name: formData.name,
        coordinates: formData.coordinates,
        owner_address: formData.owner_address,
        status: "available",
        size: formData.size,
        price: formData.price,
        description: formData.description || null,
      });

      if (error) throw error;

      toast.success("Land parcel created successfully");
      setOpen(false);
      setFormData({
        land_id: "",
        name: "",
        coordinates: "",
        size: "",
        price: "",
        description: "",
        owner_address: "",
      });
      onLandCreated();
    } catch (error: any) {
      toast.error(error.message || "Failed to create land parcel");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" />
          Add Land Parcel
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[525px] bg-card border-border">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-foreground">Create New Land Parcel</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Add a new land parcel to the registry
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="land_id" className="text-foreground">Land ID</Label>
              <Input
                id="land_id"
                value={formData.land_id}
                onChange={(e) => setFormData({ ...formData, land_id: e.target.value })}
                placeholder="e.g., L007"
                required
                className="bg-background border-border text-foreground"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="name" className="text-foreground">Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Digital Plaza"
                required
                className="bg-background border-border text-foreground"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="coordinates" className="text-foreground">Coordinates</Label>
              <Input
                id="coordinates"
                value={formData.coordinates}
                onChange={(e) => setFormData({ ...formData, coordinates: e.target.value })}
                placeholder="e.g., X: 100, Y: 200, Z: 5"
                required
                className="bg-background border-border text-foreground"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="size" className="text-foreground">Size</Label>
                <Input
                  id="size"
                  value={formData.size}
                  onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                  placeholder="e.g., 100m²"
                  required
                  className="bg-background border-border text-foreground"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="price" className="text-foreground">Price (HBAR)</Label>
                <Input
                  id="price"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="e.g., 50,000"
                  required
                  className="bg-background border-border text-foreground"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="owner_address" className="text-foreground">Owner Address</Label>
              <Input
                id="owner_address"
                value={formData.owner_address}
                onChange={(e) => setFormData({ ...formData, owner_address: e.target.value })}
                placeholder="0x0000000000000000000000000000000000000000"
                required
                className="bg-background border-border text-foreground"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description" className="text-foreground">Description (Optional)</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Add a description..."
                className="bg-background border-border text-foreground"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={loading} className="bg-primary hover:bg-primary/90">
              {loading ? "Creating..." : "Create Land Parcel"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
