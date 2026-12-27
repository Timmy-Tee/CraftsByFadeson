import React from 'react';
import { Link } from '@tanstack/react-router';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatNaira } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

export function CartDrawer(): React.ReactElement | null {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    subtotal,
    shippingFee,
    total,
  } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={closeCart}
        className="fixed inset-0 bg-brand-black/60 backdrop-blur-sm transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-brand-white text-brand-navy shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-brand-navy" />
            <h2 className="text-base font-medium uppercase tracking-[0.14em]">Your Bag</h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close bag"
            className="rounded-full p-2 text-brand-grey hover:bg-brand-surface hover:text-brand-navy transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center space-y-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-lavender text-brand-navy">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <p className="text-base font-medium text-brand-navy">Your bag is empty</p>
                <p className="text-sm text-brand-grey">
                  Explore our handcrafted necklaces, bracelets, and waist beads.
                </p>
              </div>
              <Button asChild onClick={closeCart}>
                <Link to="/shop">Browse Collection</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-5">
              {items.map(({ product, quantity, selectedSize, customNote }) => (
                <div
                  key={`${product._id}-${selectedSize || 'default'}`}
                  className="flex gap-4 rounded-2xl border border-border bg-brand-surface/50 p-3.5"
                >
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="h-20 w-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-brand-navy leading-snug">
                          {product.name}
                        </p>
                        <p className="text-xs text-brand-grey mt-0.5">
                          {product.category}
                          {selectedSize ? ` · Size: ${selectedSize}` : ''}
                        </p>
                        {customNote && (
                          <p className="text-[11px] text-brand-grey mt-1 italic">
                            Note: {customNote}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(product._id, selectedSize)}
                        aria-label={`Remove ${product.name}`}
                        className="text-brand-grey hover:text-brand-danger transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-border bg-brand-white">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product._id, quantity - 1, selectedSize)}
                          className="p-1.5 text-brand-navy hover:bg-brand-surface rounded-l-full cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-3 text-xs font-medium">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product._id, quantity + 1, selectedSize)}
                          className="p-1.5 text-brand-navy hover:bg-brand-surface rounded-r-full cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-sm font-medium text-brand-navy">
                        {formatNaira(product.price * quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border bg-brand-surface px-6 py-6 space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-brand-grey">
                <span>Subtotal</span>
                <span>{formatNaira(subtotal)}</span>
              </div>
              <div className="flex justify-between text-brand-grey">
                <span>Atelier Shipping</span>
                <span>{shippingFee === 0 ? 'Complimentary' : formatNaira(shippingFee)}</span>
              </div>
              {subtotal < 75000 && (
                <p className="text-xs text-brand-grey">
                  Add {formatNaira(75000 - subtotal)} more for complimentary shipping.
                </p>
              )}
              <Separator className="my-2" />
              <div className="flex justify-between text-base font-semibold text-brand-navy">
                <span>Total</span>
                <span>{formatNaira(total)}</span>
              </div>
            </div>

            <Button asChild className="w-full" size="lg" onClick={closeCart}>
              <Link to="/checkout">Proceed to Checkout</Link>
            </Button>
          </div>
        )}
      </aside>
    </div>
  );
}
