import { Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { DBProduct, formatPrice, getCategoryInfo, getEffectivePrice } from "../data/products";
import { useState } from "react";

interface ProductCardProps {
  product: DBProduct;
  compact?: boolean;
}

export const ProductCard = ({ product, compact = false }: ProductCardProps) => {
  const [imgError, setImgError] = useState(false);
  const cat = getCategoryInfo(product.category);
  const effective = getEffectivePrice(product);
  const hasDiscount = product.is_discounted && product.discounted_price && Number(product.discounted_price) > 0;

  return (
    <div className="group relative bg-card rounded-2xl overflow-hidden shadow-card hover:shadow-pop transition-all duration-300 hover:-translate-y-1 border border-border animate-fade-in-up flex flex-col">
      {/* Image */}
      <div className={`${cat.gradient} h-44 flex items-center justify-center relative overflow-hidden`}>
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-2 right-2 w-16 h-16 bg-white/30 rounded-full blur-xl animate-blob" />
          <div className="absolute bottom-2 left-2 w-12 h-12 bg-white/30 rounded-full blur-xl animate-blob" style={{ animationDelay: '2s' }} />
        </div>

        {product.main_image_url && !imgError ? (
          <img
            src={product.main_image_url}
            alt={product.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="relative max-h-full max-w-full object-contain p-3 group-hover:scale-110 transition-transform duration-300 drop-shadow-lg"
          />
        ) : (
          <span className="text-6xl drop-shadow-lg group-hover:scale-110 transition-transform duration-300">
            {cat.emoji}
          </span>
        )}

        <span className="absolute top-3 right-3 bg-white/90 backdrop-blur text-foreground text-xs font-bold px-3 py-1 rounded-full shadow-soft">
          {cat.ar}
        </span>

        {hasDiscount && (
          <span className="absolute top-3 left-3 bg-destructive text-destructive-foreground text-xs font-extrabold px-3 py-1 rounded-full shadow-pop animate-pulse">
            خصم {product.discount_percent || ""}%
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-4 space-y-3 flex-1 flex flex-col">
        <h3 className="font-bold text-sm leading-tight text-foreground line-clamp-2 min-h-[2.5rem]">
          {product.name}
        </h3>

        {!compact && product.short_description && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {product.short_description}
          </p>
        )}

        {!compact && !product.short_description && product.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {product.description}
          </p>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-border mt-auto gap-2">
          <div className="flex flex-col">
            {hasDiscount && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(Number(product.price))}
              </span>
            )}
            <span className="text-gradient-hero font-extrabold text-base">
              {formatPrice(effective)}
            </span>
          </div>
          <Button size="sm" className="gradient-primary border-0 hover:opacity-90 text-primary-foreground font-bold rounded-full text-xs px-4 shrink-0">
            <Sparkles className="w-3 h-3 ml-1" />
            اشتري
          </Button>
        </div>
      </div>
    </div>
  );
};
