import React from 'react';
import { Link } from '@tanstack/react-router';
import { Plus, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '@/context/CartContext';
import { formatNaira } from '@/lib/utils';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps): React.ReactElement {
  const { addItem } = useCart();

  const handleQuickAdd = (e: React.MouseEvent): void => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) {
      toast.error('This piece is currently out of stock.');
      return;
    }
    addItem(product, 1, product.sizes?.[0] || undefined);
    toast.success(`${product.name} added to your bag`);
  };

  return (
    <Link
      to="/shop/$productId"
      params={{ productId: product.slug }}
      className="group flex flex-col rounded-2xl border border-border bg-brand-white overflow-hidden transition-all duration-300 hover:shadow-lg"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-brand-surface">
        <img
          src={product.images[0]}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {product.badgeText && (
          <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-brand-border-dark bg-brand-glass px-3 py-1 backdrop-blur-md">
            <Sparkles className="h-3 w-3 text-brand-accent" />
            <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-brand-white">
              {product.badgeText}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={product.stock <= 0}
          aria-label={`Add ${product.name} to bag`}
          className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-brand-white text-brand-navy shadow-md transition-all duration-200 hover:bg-brand-navy hover:text-brand-white disabled:opacity-50 cursor-pointer"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 space-y-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-brand-grey">
            {product.category}
          </p>
          <h3 className="mt-1 text-lg font-medium leading-snug text-brand-navy group-hover:opacity-80 transition-opacity">
            {product.name}
          </h3>
        </div>

        <div className="flex items-baseline justify-between pt-2 border-t border-border">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-semibold text-brand-navy">
              {formatNaira(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-brand-grey line-through">
                {formatNaira(product.compareAtPrice)}
              </span>
            )}
          </div>
          <span className="text-xs text-brand-grey">
            {product.stock > 0 ? `${product.stock} left` : 'Sold out'}
          </span>
        </div>
      </div>
    </Link>
  );
}
