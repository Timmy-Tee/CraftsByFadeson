import React, { useState } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import {
  ArrowUpRight,
  Gem,
  Home,
  Menu,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';

const MEGA_MENU_ITEMS = [
  {
    title: 'HOME',
    subtitle: 'Atelier showcase',
    to: '/' as const,
    icon: Home,
  },
  {
    title: 'SHOP CATALOGUE',
    subtitle: 'All beaded pieces',
    to: '/shop' as const,
    icon: Gem,
  },
  {
    title: 'ABOUT & CEO',
    subtitle: 'Meet Fadeson Adeyemi',
    to: '/about' as const,
    icon: User,
  },
  {
    title: 'CHECKOUT',
    subtitle: 'Complete your order',
    to: '/checkout' as const,
    icon: ShoppingBag,
  },
  {
    title: 'BESPOKE SETS',
    subtitle: 'Bridal & custom suites',
    to: '/shop' as const,
    icon: Sparkles,
  },
];

export function Navbar(): React.ReactElement {
  const [menuOpen, setMenuOpen] = useState(false);
  const { itemCount, openCart } = useCart();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isHome = pathname === '/';

  return (
    <header
      className={cn(
        'z-40 w-full transition-colors duration-300',
        isHome
          ? 'absolute top-0 left-0 bg-transparent text-brand-white'
          : 'sticky top-0 bg-brand-black/95 backdrop-blur-md text-brand-white border-b border-brand-border-dark'
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-10">
        {/* Brand Wordmark */}
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="text-lg font-medium uppercase tracking-[0.22em] text-brand-white hover:opacity-80 transition-opacity"
        >
          CRAFTSBYFADESON
        </Link>

        {/* Right-Center Discipline Labels (Apollo signature touch) */}
        <div className="hidden lg:flex flex-col items-end text-[11px] font-medium uppercase tracking-[0.16em] text-brand-white/75 leading-tight space-y-0.5 mr-8 ml-auto">
          <span>HANDCRAFTED BEADS</span>
          <span>BESPOKE NECKLACES</span>
          <span>BRACELET ATELIER</span>
          <span>ARTISAN EARRINGS</span>
        </div>

        {/* Actions: Quick Links, Cart, Hamburger */}
        <div className="flex items-center gap-3">
          <Link
            to="/shop"
            className="hidden sm:inline-flex items-center rounded-full border border-brand-border-dark bg-brand-glass px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-brand-white backdrop-blur-md hover:bg-brand-glass-hover transition-colors"
          >
            Shop
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label="Open shopping bag"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-brand-border-dark bg-brand-glass text-brand-white backdrop-blur-md hover:bg-brand-glass-hover transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-accent px-1 text-[10px] font-bold text-brand-black">
                {itemCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-border-dark bg-brand-glass text-brand-white backdrop-blur-md hover:bg-brand-glass-hover transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Apollo-style Frosted Glass Mega-Menu Overlay */}
      {menuOpen && (
        <div className="mx-auto max-w-7xl px-6 pb-8 md:px-10">
          <div className="rounded-2xl border border-brand-border-dark bg-brand-glass p-6 backdrop-blur-xl shadow-2xl">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {MEGA_MENU_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.title}
                    to={item.to}
                    onClick={() => setMenuOpen(false)}
                    className="group flex items-center justify-between rounded-xl border border-brand-border-dark/60 bg-brand-black/40 p-4 transition-all hover:bg-brand-black/70"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-white text-brand-navy transition-transform group-hover:scale-105">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand-white">
                          {item.title}
                        </p>
                        <p className="text-xs text-brand-grey-light">{item.subtitle}</p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-brand-grey-light transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-white" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
