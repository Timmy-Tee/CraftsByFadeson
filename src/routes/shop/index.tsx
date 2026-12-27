import React, { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { api } from '@/lib/api';
import { ProductCard } from '@/components/shop/ProductCard';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export const Route = createFileRoute('/shop/')({
  component: ShopPage,
});

function ShopPage(): React.ReactElement {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: brand } = useQuery({
    queryKey: ['brand'],
    queryFn: api.getBrandInfo,
  });

  const categories = ['All', ...(brand?.categories || [])];

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products', selectedCategory, searchQuery],
    queryFn: () =>
      api.getProducts({
        category: selectedCategory,
        search: searchQuery.trim() || undefined,
      }),
  });

  return (
    <div className="bg-brand-white text-brand-navy py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        {/* Header */}
        <div className="grid grid-cols-1 gap-8 border-b border-border pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-grey">
              ATELIER CATALOGUE
            </p>
            <h1 className="text-4xl font-light tracking-tight text-brand-navy sm:text-6xl">
              Handcrafted beaded pieces
            </h1>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-brand-grey">
              {brand?.heroSubtitle ||
                'Explore our small-batch handcrafted beaded jewelry, strung by hand in our Lagos studio.'}
            </p>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  'rounded-full px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-all cursor-pointer',
                  selectedCategory === category
                    ? 'bg-brand-navy text-brand-white'
                    : 'bg-brand-surface text-brand-grey hover:bg-brand-lavender hover:text-brand-navy'
                )}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-grey" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pearls, amber, beads..."
              className="pl-10 rounded-full"
            />
          </div>
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-[460px] animate-pulse rounded-2xl bg-brand-surface border border-border"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="mt-16 rounded-2xl border border-border bg-brand-surface p-12 text-center space-y-3">
            <p className="text-lg font-medium text-brand-navy">No matching pieces found</p>
            <p className="text-sm text-brand-grey">
              Try selecting another category or clearing your search query.
            </p>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
