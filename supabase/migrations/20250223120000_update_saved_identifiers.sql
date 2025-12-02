-- Ensure saved table can store both numeric and string identifiers
ALTER TABLE public.saved
  ALTER COLUMN cargo_id TYPE TEXT USING cargo_id::text,
  ALTER COLUMN ship_id TYPE TEXT USING ship_id::text;

ALTER TABLE public.saved
  ADD COLUMN IF NOT EXISTS cargo_identifier TEXT,
  ADD COLUMN IF NOT EXISTS ship_identifier TEXT;

CREATE INDEX IF NOT EXISTS idx_saved_cargo_identifier ON public.saved(cargo_identifier);
CREATE INDEX IF NOT EXISTS idx_saved_ship_identifier ON public.saved(ship_identifier);

ALTER TABLE public.saved
  DROP CONSTRAINT IF EXISTS at_least_one_id;

ALTER TABLE public.saved
  ADD CONSTRAINT at_least_one_id CHECK (
    cargo_id IS NOT NULL OR ship_id IS NOT NULL OR cargo_identifier IS NOT NULL OR ship_identifier IS NOT NULL
  );

