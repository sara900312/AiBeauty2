UPDATE public.products SET updated_at = COALESCE(updated_at, created_at, now()) WHERE updated_at IS NULL;
ALTER TABLE public.products ALTER COLUMN updated_at SET NOT NULL;
ALTER TABLE public.products ALTER COLUMN updated_at SET DEFAULT now();