import React from 'react';
import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { api } from '@/lib/api';
import { Separator } from '@/components/ui/separator';

export function Footer(): React.ReactElement {
  const { data: brand } = useQuery({
    queryKey: ['brand'],
    queryFn: api.getBrandInfo,
  });

  const displayCategories = (brand?.categories || []).slice(0, 4);

  return (
    <footer className="bg-brand-black text-brand-white pt-20 pb-10">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        {/* Band 1: Pre-Footer CTA Row */}
        <div className="flex flex-col justify-between gap-10 pb-16 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-brand-border-dark bg-brand-glass px-4 py-2 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-brand-accent" />
              <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-brand-white">
                {brand?.heroStatusText || 'CRAFTING BESPOKE PIECES'}
              </span>
            </div>
            <h2 className="text-4xl font-light leading-[1.08] tracking-tight text-brand-white md:text-5xl lg:text-6xl">
              {brand?.tagline || 'Wearable beadwork crafted with calm precision & soul'}
            </h2>
          </div>

          <Link
            to="/shop"
            className="group inline-flex items-center gap-4 self-start rounded-full border border-brand-border-dark bg-brand-glass p-2 pr-6 backdrop-blur-md transition-all hover:bg-brand-glass-hover lg:self-end"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-white text-brand-navy transition-transform group-hover:scale-105">
              <ArrowRight className="h-5 w-5" />
            </span>
            <div className="text-left">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand-white">
                EXPLORE THE COLLECTION
              </p>
              <p className="text-xs text-brand-grey-light">Hand-strung in small batches</p>
            </div>
          </Link>
        </div>

        <Separator className="bg-brand-border-dark" />

        {/* Band 2: Main Footer Grid */}
        <div className="grid grid-cols-1 gap-12 py-16 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-6">
            <Link
              to="/"
              className="inline-block text-lg font-medium uppercase tracking-[0.22em] text-brand-white"
            >
              {(brand?.brandName || 'CraftsByFadeson').toUpperCase()}
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-brand-grey-light">
              {brand?.heroSubtitle || ''}
            </p>
            <div className="flex items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border-dark text-brand-white/80 hover:bg-brand-white hover:text-brand-navy transition-colors"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${brand?.contactEmail || 'hello@craftsbyfadeson.com'}`}
                aria-label="Email"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border-dark text-brand-white/80 hover:bg-brand-white hover:text-brand-navy transition-colors"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-brand-grey-light">
              PAGES
            </h3>
            <ul className="space-y-3 text-sm text-brand-white/85">
              <li>
                <Link to="/" className="hover:text-brand-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-brand-white transition-colors">
                  Catalogue
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-brand-white transition-colors">
                  About &amp; CEO
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-brand-white transition-colors">
                  Checkout
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-brand-grey-light">
              ATELIER
            </h3>
            <ul className="space-y-3 text-sm text-brand-white/85">
              {displayCategories.map((cat) => (
                <li key={cat}>
                  <Link to="/shop" className="hover:text-brand-white transition-colors">
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-brand-grey-light">
              CONTACT
            </h3>
            <ul className="space-y-3 text-sm text-brand-white/85">
              {brand?.atelierLocation && (
                <li className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-brand-accent shrink-0" />
                  <span>{brand.atelierLocation}</span>
                </li>
              )}
              {brand?.contactEmail && (
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-brand-accent shrink-0" />
                  <span>{brand.contactEmail}</span>
                </li>
              )}
              {brand?.contactPhone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-brand-accent shrink-0" />
                  <span>{brand.contactPhone}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <Separator className="bg-brand-border-dark" />

        {/* Band 3: Attribution */}
        <div className="flex flex-col items-center justify-between gap-4 pt-8 text-xs text-brand-grey-light sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {brand?.brandName || 'CraftsByFadeson'} Atelier. All
            rights reserved.
          </p>
          <p>Handcrafted Beaded Jewelry · Lagos &amp; Worldwide</p>
        </div>
      </div>
    </footer>
  );
}
