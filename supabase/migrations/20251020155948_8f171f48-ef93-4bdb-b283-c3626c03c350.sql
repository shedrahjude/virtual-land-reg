-- Create profiles table for user data
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  wallet_address text UNIQUE,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Create land_parcels table
CREATE TABLE public.land_parcels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  land_id text UNIQUE NOT NULL,
  name text NOT NULL,
  coordinates text NOT NULL,
  owner_address text NOT NULL,
  status text NOT NULL CHECK (status IN ('available', 'owned', 'developed')),
  size text NOT NULL,
  price text NOT NULL,
  description text,
  nft_token_id text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.land_parcels ENABLE ROW LEVEL SECURITY;

-- Land parcels policies - public read, authenticated write
CREATE POLICY "Anyone can view land parcels"
  ON public.land_parcels FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create land parcels"
  ON public.land_parcels FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update land parcels"
  ON public.land_parcels FOR UPDATE
  TO authenticated
  USING (true);

-- Create transactions table
CREATE TABLE public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  land_parcel_id uuid REFERENCES public.land_parcels(id) ON DELETE CASCADE,
  transaction_type text NOT NULL CHECK (transaction_type IN ('mint', 'transfer', 'sale', 'development')),
  from_address text,
  to_address text,
  amount text,
  transaction_hash text,
  hedera_transaction_id text,
  timestamp timestamptz DEFAULT now() NOT NULL,
  metadata jsonb
);

-- Enable RLS
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Transactions policies
CREATE POLICY "Anyone can view transactions"
  ON public.transactions FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create transactions"
  ON public.transactions FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create trigger function for updating updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Add triggers
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_land_parcels_updated_at
  BEFORE UPDATE ON public.land_parcels
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Create trigger for auto-creating profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'display_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Insert sample land data
INSERT INTO public.land_parcels (land_id, name, coordinates, owner_address, status, size, price, description) VALUES
  ('L001', 'Genesis Plaza', 'X: 120, Y: 340, Z: 5', '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb', 'developed', '100m²', '50,000', 'Prime location in the central district'),
  ('L002', 'Cyber District Alpha', 'X: 245, Y: 128, Z: 2', '0x892a3b745Dc9e6734f2bEb532925Cc6634C053', 'owned', '250m²', '125,000', 'Tech hub area with high traffic'),
  ('L003', 'Neon Heights', 'X: 89, Y: 456, Z: 8', '0x000000000000000000000000000000000000000', 'available', '150m²', '75,000', 'Elevated position with scenic views'),
  ('L004', 'Digital Harbor', 'X: 340, Y: 210, Z: 3', '0x456f2bEb532925Cc6634C053892a3b745Dc9e6', 'owned', '300m²', '180,000', 'Waterfront property with development potential'),
  ('L005', 'Metaverse Central', 'X: 512, Y: 512, Z: 10', '0x634C053892a3b745Dc9e6456f2bEb532925Cc6', 'developed', '500m²', '350,000', 'Premium commercial zone'),
  ('L006', 'Virtual Valley', 'X: 78, Y: 291, Z: 1', '0x000000000000000000000000000000000000000', 'available', '80m²', '35,000', 'Starter parcel in growing area');