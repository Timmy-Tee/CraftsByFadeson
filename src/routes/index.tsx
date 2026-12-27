import React, { useRef, useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Gem,
  HeartHandshake,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { formatNaira } from '@/lib/utils';
import { ProductCard } from '@/components/shop/ProductCard';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/')({
  component: HomePage,
});

function HomePage(): React.ReactElement {
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const { data: brand } = useQuery({
    queryKey: ['brand'],
    queryFn: api.getBrandInfo,
  });

  const { data: latestProducts = [], isLoading: loadingLatest } = useQuery({
    queryKey: ['products', 'latest'],
    queryFn: () => api.getProducts({ sort: 'latest', limit: 5 }),
  });

  const { data: featuredProducts = [], isLoading: loadingProducts } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => api.getProducts({ featured: true }),
  });

  const newsletterMutation = useMutation({
    mutationFn: (email: string) => api.subscribeNewsletter(email),
    onSuccess: (res) => {
      toast.success(res.message);
      setNewsletterEmail('');
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  const scrollCarousel = (direction: 'prev' | 'next'): void => {
    if (!carouselRef.current) return;
    const offset = direction === 'next' ? 400 : -400;
    carouselRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const handleNewsletterSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    newsletterMutation.mutate(newsletterEmail);
  };

  const marqueeItems = brand?.marqueeItems || [];
  const processSlides = brand?.processSlides || [];
  const highlights = brand?.highlights || [];
  const faqs = brand?.faqs || [];

  return (
    <div className="bg-brand-white text-brand-navy">
      {/* 1. HERO SECTION */}
      <section className="relative flex min-h-[860px] h-screen w-full items-end overflow-hidden bg-brand-black">
        {brand?.heroImage && (
          <img
            src={brand.heroImage}
            alt={`${brand.brandName} bespoke beaded jewelry editorial`}
            className="absolute inset-0 h-full w-full object-cover opacity-70"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-black via-brand-black/40 to-brand-black/50" />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col justify-between gap-10 px-6 pb-16 pt-36 md:px-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-brand-border-dark bg-brand-glass px-4 py-2 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-brand-accent" />
              <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-brand-white">
                {brand?.heroStatusText || 'CRAFTING BESPOKE PIECES'}
              </span>
            </div>
            <h1 className="text-4xl font-light leading-[1.05] tracking-tight text-brand-white sm:text-6xl lg:text-[68px]">
              {brand?.heroTitle || ''}
            </h1>
          </div>

          <a
            href="#latest-bento"
            className="group inline-flex items-center gap-4 self-start rounded-full border border-brand-border-dark bg-brand-glass p-2 pr-6 backdrop-blur-md transition-all hover:bg-brand-glass-hover lg:self-end"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-white text-brand-navy transition-transform group-hover:translate-y-0.5">
              <ArrowDown className="h-5 w-5" />
            </span>
            <div className="text-left">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand-white">
                EXPLORE THE COLLECTION
              </p>
              <p className="text-xs text-brand-grey-light">Handcrafted in Lagos</p>
            </div>
          </a>
        </div>
      </section>

      {/* 2. MINIMAL MARQUEE STRIP (From DB) */}
      {marqueeItems.length > 0 && (
        <div className="overflow-hidden border-b border-border bg-brand-white py-8">
          <div className="animate-marquee items-center gap-16">
            {[...marqueeItems, ...marqueeItems].map((label, idx) => (
              <div
                key={`${label}-${idx}`}
                className="flex items-center gap-4 text-sm font-medium uppercase tracking-[0.22em] text-brand-grey-light whitespace-nowrap"
              >
                <Gem className="h-4 w-4 text-brand-grey-light" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. ASYMMETRIC SPLIT + HORIZONTAL CRAFT CAROUSEL (From DB) */}
      {processSlides.length > 0 && (
        <section className="py-24 md:py-32 overflow-hidden">
          <div className="mx-auto max-w-7xl px-6 md:px-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-grey leading-relaxed">
                  PIECES THAT
                  <br />
                  RESONATE
                </p>
              </div>
              <div className="lg:col-span-8">
                <h2 className="text-3xl font-light leading-[1.15] tracking-tight text-brand-navy sm:text-5xl">
                  Our artisans and beadwork designers craft timeless silhouettes made to move with
                  you.
                </h2>
              </div>
            </div>

            <div
              ref={carouselRef}
              className="mt-16 flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {processSlides.map((slide) => (
                <div
                  key={slide.step}
                  className="relative h-[460px] w-[320px] shrink-0 snap-start overflow-hidden rounded-2xl bg-brand-black sm:w-[370px]"
                >
                  <img
                    src={slide.image}
                    alt={slide.step}
                    className="h-full w-full object-cover opacity-85 transition-transform duration-700 hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-x-4 bottom-4 rounded-xl border border-brand-border-dark bg-brand-glass p-5 backdrop-blur-md">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-white">
                      {slide.step}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-brand-white/80">{slide.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center gap-3">
              <button
                type="button"
                onClick={() => scrollCarousel('prev')}
                aria-label="Previous slide"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-surface text-brand-navy hover:bg-brand-lavender transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel('next')}
                aria-label="Next slide"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-surface text-brand-navy hover:bg-brand-lavender transition-colors cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 4. LATEST IN THE CATALOGUE — BENTO GRID (replaces "AN AWARD-WINNING BEADWORK ATELIER") */}
      <section id="latest-bento" className="py-20 md:py-28 bg-brand-surface/50 border-y border-border">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="flex flex-col justify-between gap-6 mb-12 sm:flex-row sm:items-end">
            <div className="space-y-3">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-grey">
                JUST ARRIVED
              </p>
              <h2 className="text-3xl font-light tracking-tight text-brand-navy sm:text-5xl">
                Latest in the catalogue
              </h2>
            </div>
            <Button asChild variant="outline">
              <Link to="/shop" className="inline-flex items-center gap-2">
                Explore All Pieces
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {loadingLatest ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-4 md:grid-rows-2 md:h-[620px]">
              <div className="md:col-span-2 md:row-span-2 animate-pulse rounded-2xl bg-brand-surface border border-border min-h-[320px]" />
              <div className="animate-pulse rounded-2xl bg-brand-surface border border-border min-h-[220px]" />
              <div className="animate-pulse rounded-2xl bg-brand-surface border border-border min-h-[220px]" />
              <div className="md:col-span-2 animate-pulse rounded-2xl bg-brand-surface border border-border min-h-[220px]" />
            </div>
          ) : latestProducts.length === 0 ? (
            <div className="rounded-2xl border border-border bg-brand-white p-12 text-center text-brand-grey">
              No pieces in the catalogue yet. Check back soon for our newest atelier release.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-4 md:auto-rows-[290px]">
              {latestProducts.slice(0, 5).map((product, index) => {
                // Bento grid spans: 0 = large 2x2 hero tile, 1 & 2 = 1x1 tiles, 3 = 2x1 wide tile, 4 = optional
                let spanClass = 'md:col-span-1 md:row-span-1';
                if (index === 0) spanClass = 'md:col-span-2 md:row-span-2 min-h-[380px]';
                else if (index === 3 && latestProducts.length === 4) {
                  spanClass = 'md:col-span-2 md:row-span-1 min-h-[260px]';
                } else {
                  spanClass = 'md:col-span-1 md:row-span-1 min-h-[260px]';
                }

                return (
                  <Link
                    key={product._id}
                    to="/shop/$productId"
                    params={{ productId: product.slug }}
                    className={`group relative overflow-hidden rounded-2xl bg-brand-black border border-border ${spanClass}`}
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-black/85 via-brand-black/25 to-transparent" />

                    <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-brand-border-dark bg-brand-glass px-3 py-1 backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
                      <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-brand-white">
                        {product.badgeText || (index === 0 ? 'Newest' : product.category)}
                      </span>
                    </div>

                    <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-brand-white/90 text-brand-navy opacity-0 transition-all duration-300 group-hover:opacity-100">
                      <ArrowUpRight className="h-4 w-4" />
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-brand-white/75">
                          {product.category}
                        </p>
                        <h3
                          className={`mt-1 font-light text-brand-white leading-snug ${
                            index === 0 ? 'text-2xl sm:text-3xl' : 'text-base sm:text-lg truncate'
                          }`}
                        >
                          {product.name}
                        </h3>
                      </div>
                      <p className="shrink-0 text-sm sm:text-base font-semibold text-brand-white">
                        {formatNaira(product.price)}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 5. MEET THE FOUNDER & CEO (Founder's picture on the RIGHT side) */}
      <section className="px-4 pt-24 sm:px-6 md:px-10">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[24px] bg-brand-black text-brand-white">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Side: Text & Story */}
            <div className="lg:col-span-7 flex flex-col justify-center p-8 sm:p-14 lg:p-16 space-y-6 order-2 lg:order-1">
              <div className="inline-flex w-fit items-center gap-2.5 rounded-full border border-brand-border-dark bg-brand-glass px-4 py-2 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-brand-accent" />
                <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-brand-white">
                  MEET THE FOUNDER &amp; CEO
                </span>
              </div>

              <h2 className="text-3xl font-light leading-[1.1] tracking-tight text-brand-white sm:text-5xl">
                {brand?.storyTitle || ''}
              </h2>

              {brand?.ceo && (
                <div className="space-y-2 pt-1">
                  <p className="text-lg font-medium text-brand-white">{brand.ceo.name}</p>
                  <p className="text-sm leading-relaxed text-brand-grey-light max-w-xl">
                    {brand.ceo.bio}
                  </p>
                </div>
              )}

              <div className="pt-2">
                <Button asChild variant="glass" size="lg">
                  <Link to="/about">Read Fadeson&apos;s Story</Link>
                </Button>
              </div>
            </div>

            {/* Right Side: Founder's Portrait Picture */}
            <div className="lg:col-span-5 relative min-h-[380px] lg:min-h-[540px] order-1 lg:order-2">
              {brand?.ceo?.portraitUrl && (
                <img
                  src={brand.ceo.portraitUrl}
                  alt={brand.ceo.name || 'Founder & CEO'}
                  className="absolute inset-0 h-full w-full object-cover object-top"
                  loading="lazy"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-brand-black/60 via-transparent to-transparent lg:bg-gradient-to-r lg:from-brand-black/40 lg:via-transparent lg:to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* 6. FEATURED COLLECTION GRID (Live MongoDB Products) */}
      <section id="featured-collection" className="py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="mx-auto max-w-2xl text-center space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-grey">
              SIGNATURE COLLECTION
            </p>
            <h2 className="text-3xl font-light tracking-tight text-brand-navy sm:text-5xl">
              Beadwork that feels timeless yet unmistakably modern
            </h2>
            <p className="text-base leading-relaxed text-brand-grey">
              Order directly from our curated atelier release. Each piece is available in limited
              batches with selectable or custom sizing.
            </p>
          </div>

          {loadingProducts ? (
            <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-[420px] animate-pulse rounded-2xl bg-brand-surface border border-border"
                />
              ))}
            </div>
          ) : (
            <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.slice(0, 4).map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}

          <div className="mt-12 text-center">
            <Button asChild size="lg">
              <Link to="/shop">View Full Catalogue</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 7. ALTERNATING 50/50 ATELIER HIGHLIGHTS (From DB) */}
      {highlights.length > 0 && (
        <section className="py-12 md:py-20">
          <div className="mx-auto max-w-7xl px-6 md:px-10 space-y-24">
            {highlights.map((item, idx) => {
              const isInverted = idx % 2 === 1;
              const Icon = isInverted ? HeartHandshake : Sparkles;

              return (
                <div
                  key={item.number}
                  className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2"
                >
                  <div className={`space-y-6 ${isInverted ? 'order-1 lg:order-2' : ''}`}>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-lavender text-brand-navy">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-3xl font-light tracking-tight text-brand-navy sm:text-4xl">
                      {item.title}
                    </h3>
                    <p className="text-base leading-relaxed text-brand-grey">{item.description}</p>
                    <ul className="space-y-3.5 pt-2">
                      {item.points.map((point) => (
                        <li key={point} className="flex items-center gap-3 text-sm text-brand-navy">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-lavender text-brand-navy">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className={`relative overflow-hidden rounded-2xl bg-brand-surface ${
                      isInverted ? 'order-2 lg:order-1' : ''
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="aspect-square w-full object-cover"
                      loading="lazy"
                    />
                    <span className="absolute left-5 top-5 rounded-full border border-brand-border-dark bg-brand-glass px-3.5 py-1.5 text-xs font-medium text-brand-white backdrop-blur-md">
                      {item.number}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 8. ROUNDED NEWSLETTER BANNER */}
      <section className="px-4 py-20 sm:px-6 md:px-10">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[24px] bg-brand-navy px-6 py-20 text-center sm:px-12">
          {brand?.newsletterImage && (
            <img
              src={brand.newsletterImage}
              alt="Atelier newsletter background"
              className="absolute inset-0 h-full w-full object-cover opacity-35"
              loading="lazy"
            />
          )}
          <div className="relative z-10 mx-auto max-w-xl space-y-8">
            <h2 className="text-3xl font-light tracking-tight text-brand-white sm:text-5xl">
              Subscribe to our atelier notes
            </h2>
            <form
              onSubmit={handleNewsletterSubmit}
              className="flex flex-col gap-2 rounded-full bg-brand-white p-2 sm:flex-row sm:items-center"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="EMAIL ADDRESS"
                className="flex-1 bg-transparent px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-brand-navy placeholder:text-brand-grey focus:outline-none"
              />
              <button
                type="submit"
                disabled={newsletterMutation.isPending}
                className="rounded-full bg-brand-navy px-8 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-brand-white hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
              >
                {newsletterMutation.isPending ? 'SENDING...' : 'SUBMIT'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 9. 2x2 FAQ ACCORDION GRID (From DB) */}
      {faqs.length > 0 && (
        <section className="py-16 pb-28">
          <div className="mx-auto max-w-5xl px-6 md:px-10">
            <div className="text-center space-y-3 mb-14">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-grey">FAQ</p>
              <h2 className="text-3xl font-light tracking-tight text-brand-navy sm:text-5xl">
                Advice and answers from {brand?.brandName || 'CraftsByFadeson'}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-x-12 gap-y-2 md:grid-cols-2">
              {faqs.map((item) => (
                <Accordion key={item.id} type="single" collapsible>
                  <AccordionItem value={item.id}>
                    <AccordionTrigger>{item.q}</AccordionTrigger>
                    <AccordionContent>{item.a}</AccordionContent>
                  </AccordionItem>
                </Accordion>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
