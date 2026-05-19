-- جدول المنتجات
CREATE TABLE public.products (
  id BIGINT PRIMARY KEY,
  name TEXT NOT NULL,
  name_en TEXT,
  description TEXT,
  description_en TEXT,
  short_description TEXT,
  short_description_en TEXT,
  price NUMERIC NOT NULL DEFAULT 0,
  discounted_price NUMERIC DEFAULT 0,
  category TEXT,
  subcategory_id BIGINT,
  stock INTEGER DEFAULT 0,
  is_discounted BOOLEAN DEFAULT false,
  discount_percent INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT false,
  is_popular BOOLEAN DEFAULT false,
  barcode TEXT,
  slug TEXT,
  main_image_url TEXT,
  image_1 TEXT,
  image_2 TEXT,
  image_3 TEXT,
  image_4 TEXT,
  additional_images TEXT,
  additional_images_list TEXT,
  images JSONB,
  specifications JSONB,
  detailed_address TEXT,
  published BOOLEAN DEFAULT true,
  main_store_name TEXT,
  order_id BIGINT,
  store_id BIGINT,
  discounted_quantity INTEGER DEFAULT 0,
  skin_problems TEXT[],
  routine_type TEXT,
  routine_type_secondary TEXT,
  seasons TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- فهارس للأداء
CREATE INDEX idx_products_category ON public.products(category);
CREATE INDEX idx_products_published ON public.products(published);
CREATE INDEX idx_products_featured ON public.products(is_featured);

-- تفعيل RLS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- أي شخص يقدر يشوف المنتجات المنشورة (متجر عام)
CREATE POLICY "Anyone can view published products"
  ON public.products
  FOR SELECT
  USING (published = true);

-- دالة تحديث updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();