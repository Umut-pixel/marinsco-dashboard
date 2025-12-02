-- Create saved table for bookmarked cargo and ships
CREATE TABLE IF NOT EXISTS public.saved (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  cargo_id TEXT,
  ship_id TEXT,
  cargo_identifier TEXT,
  ship_identifier TEXT,
  status TEXT DEFAULT 'active',
  matched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Ensure at least one of cargo_id/ship_id/identifiers is set
  CONSTRAINT at_least_one_id CHECK (
    cargo_id IS NOT NULL OR ship_id IS NOT NULL OR cargo_identifier IS NOT NULL OR ship_identifier IS NOT NULL
  ),
  
  -- Prevent duplicate bookmarks
  CONSTRAINT unique_cargo_bookmark UNIQUE (cargo_id, cargo_identifier),
  CONSTRAINT unique_ship_bookmark UNIQUE (ship_id, ship_identifier)
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_saved_cargo_id ON public.saved(cargo_id);
CREATE INDEX IF NOT EXISTS idx_saved_ship_id ON public.saved(ship_id);
CREATE INDEX IF NOT EXISTS idx_saved_cargo_identifier ON public.saved(cargo_identifier);
CREATE INDEX IF NOT EXISTS idx_saved_ship_identifier ON public.saved(ship_identifier);
CREATE INDEX IF NOT EXISTS idx_saved_matched_at ON public.saved(matched_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE public.saved ENABLE ROW LEVEL SECURITY;

-- Create policies (adjust based on your auth setup)
-- For now, allow all operations (you can restrict this later)
CREATE POLICY "Allow all operations on saved" ON public.saved
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Add comments
COMMENT ON TABLE public.saved IS 'Stores bookmarked cargo and ships';
COMMENT ON COLUMN public.saved.cargo_id IS 'Reference to bookmarked cargo';
COMMENT ON COLUMN public.saved.ship_id IS 'Reference to bookmarked ship';
COMMENT ON COLUMN public.saved.status IS 'Status of the bookmark (active, archived, etc.)';
COMMENT ON COLUMN public.saved.matched_at IS 'When the bookmark was created';

