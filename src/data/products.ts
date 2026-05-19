// أنواع المنتجات من قاعدة البيانات
export type DBProduct = {
  id: number;
  name: string;
  name_en: string | null;
  description: string | null;
  short_description: string | null;
  price: number;
  discounted_price: number | null;
  category: string | null;
  stock: number | null;
  is_discounted: boolean | null;
  discount_percent: number | null;
  is_featured: boolean | null;
  is_popular: boolean | null;
  main_image_url: string | null;
  slug: string | null;
  barcode: string | null;
  skin_problems: string[] | null;
  routine_type: string | null;
  seasons: string | null;
};

export const CATEGORY_LABELS: Record<string, { ar: string; emoji: string; gradient: string }> = {
  makeup: { ar: "ميك أب", emoji: "💄", gradient: "gradient-beauty" },
  skincare: { ar: "العناية بالبشرة", emoji: "🧴", gradient: "gradient-tech" },
  hair_care: { ar: "العناية بالشعر", emoji: "💇‍♀️", gradient: "gradient-primary" },
  body_care: { ar: "العناية بالجسم", emoji: "🛁", gradient: "gradient-bot" },
  nail_care: { ar: "العناية بالأظافر", emoji: "💅", gradient: "gradient-beauty" },
  beauty_tools: { ar: "أدوات تجميل", emoji: "🪞", gradient: "gradient-accent" },
  perfumes: { ar: "عطور", emoji: "🌸", gradient: "gradient-beauty" },
  uncategorized: { ar: "منتجات", emoji: "✨", gradient: "gradient-primary" },
};

export const getCategoryInfo = (category: string | null) => {
  if (!category) return CATEGORY_LABELS.uncategorized;
  return CATEGORY_LABELS[category] ?? CATEGORY_LABELS.uncategorized;
};

export const formatPrice = (price: number) =>
  `${Number(price).toLocaleString("ar-IQ")} د.ع`;

export const getEffectivePrice = (p: Pick<DBProduct, "price" | "discounted_price" | "is_discounted">) => {
  if (p.is_discounted && p.discounted_price && Number(p.discounted_price) > 0) {
    return Number(p.discounted_price);
  }
  return Number(p.price);
};
