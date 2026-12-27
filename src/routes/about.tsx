import React from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { Check, Instagram, Mail, MapPin } from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

export const Route = createFileRoute('/about')({
  component: AboutPage,
});

function AboutPage(): React.ReactElement {
  const { data: brand, isLoading } = useQuery({
    queryKey: ['brand'],
    queryFn: api.getBrandInfo,
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-24 md:px-10 space-y-8">
        <div className="h-16 w-2/3 animate-pulse rounded-xl bg-brand-surface" />
        <div className="h-96 w-full animate-pulse rounded-2xl bg-brand-surface" />
      </div>
    );
  }

  return (
    <div className="bg-brand-white text-brand-navy">
      {/* Editorial Header */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-grey">
                ABOUT {brand?.brandName?.toUpperCase() || 'CRAFTSBYFADESON'}
              </p>
            </div>
            <div className="lg:col-span-8 space-y-6">
              <h1 className="text-4xl font-light leading-[1.1] tracking-tight text-brand-navy sm:text-6xl">
                {brand?.storyTitle}
              </h1>
              <p className="text-lg leading-relaxed text-brand-grey whitespace-pre-line">
                {brand?.storyContent}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CEO & Founder Spotlight */}
      {brand?.ceo && (
        <section className="px-4 sm:px-6 md:px-10 pb-24">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-[24px] bg-brand-black text-brand-white">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-5 relative min-h-[420px]">
                <img
                  src={brand.ceo.portraitUrl}
                  alt={brand.ceo.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="lg:col-span-7 flex flex-col justify-between p-8 sm:p-14 space-y-8">
                <div className="space-y-5">
                  <div className="inline-flex items-center gap-2.5 rounded-full border border-brand-border-dark bg-brand-glass px-4 py-2">
                    <span className="h-2 w-2 rounded-full bg-brand-accent" />
                    <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-brand-white">
                      {brand.ceo.title}
                    </span>
                  </div>

                  <h2 className="text-3xl font-light tracking-tight text-brand-white sm:text-5xl">
                    {brand.ceo.name}
                  </h2>

                  <p className="text-base leading-relaxed text-brand-grey-light whitespace-pre-line">
                    {brand.ceo.bio}
                  </p>

                  <blockquote className="border-l-2 border-brand-accent pl-5 text-lg font-light italic text-brand-white/90">
                    &ldquo;{brand.ceo.quote}&rdquo;
                  </blockquote>
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-brand-border-dark text-sm text-brand-grey-light">
                  <span className="inline-flex items-center gap-2">
                    <Mail className="h-4 w-4 text-brand-accent" />
                    {brand.ceo.email}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Instagram className="h-4 w-4 text-brand-accent" />
                    {brand.ceo.instagram}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-brand-accent" />
                    {brand.atelierLocation}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Atelier Pillars (from DB) */}
      <section className="py-12 pb-28">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          {brand?.pillars && brand.pillars.length > 0 && (
            <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
              {brand.pillars.map((pillar) => (
                <div
                  key={pillar.num}
                  className="rounded-2xl border border-border bg-brand-surface p-8 space-y-4"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-lavender text-xs font-semibold text-brand-navy">
                    {pillar.num}
                  </span>
                  <h3 className="text-xl font-medium text-brand-navy">{pillar.title}</h3>
                  <p className="text-sm leading-relaxed text-brand-grey">{pillar.body}</p>
                </div>
              ))}
            </div>
          )}

          <Separator className="my-16" />

          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-brand-grey">
                <Check className="h-4 w-4 text-brand-accent" />
                <span>READY TO WEAR</span>
              </div>
              <h3 className="text-2xl font-light text-brand-navy">
                Explore the latest {brand?.brandName || 'CraftsByFadeson'} release
              </h3>
            </div>
            <Button asChild size="lg">
              <Link to="/shop">Shop the Collection</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
