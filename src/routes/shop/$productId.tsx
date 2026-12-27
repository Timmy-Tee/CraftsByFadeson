import React, { useEffect, useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Check,
  Mail,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useCart } from '@/context/CartContext';
import { formatNaira, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';

export const Route = createFileRoute('/shop/$productId')({
  component: ProductDetailPage,
});

function ProductDetailPage(): React.ReactElement {
  const { productId } = Route.useParams();
  const { addItem } = useCart();
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [customNote, setCustomNote] = useState('');

  // Custom size inquiry dialog state
  const [customSizeOpen, setCustomSizeOpen] = useState(false);
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryPhone, setInquiryPhone] = useState('');
  const [requestedSize, setRequestedSize] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');

  const {
    data: product,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => api.getProduct(productId),
  });

  useEffect(() => {
    if (product?.sizes && product.sizes.length > 0 && !selectedSize) {
      setSelectedSize(product.sizes[0]);
    }
  }, [product, selectedSize]);

  const inquiryMutation = useMutation({
    mutationFn: api.createCustomSizeRequest,
    onSuccess: (res) => {
      toast.success(res.message);
      setCustomSizeOpen(false);
      setInquiryName('');
      setInquiryEmail('');
      setInquiryPhone('');
      setRequestedSize('');
      setInquiryMessage('');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-20 md:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          <div className="aspect-[4/5] animate-pulse rounded-2xl bg-brand-surface" />
          <div className="space-y-6">
            <div className="h-8 w-1/3 animate-pulse rounded bg-brand-surface" />
            <div className="h-12 w-3/4 animate-pulse rounded bg-brand-surface" />
            <div className="h-32 w-full animate-pulse rounded bg-brand-surface" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-28 text-center space-y-6">
        <h1 className="text-3xl font-light text-brand-navy">Piece not found</h1>
        <p className="text-brand-grey">
          This piece may have been archived or sold out in our recent studio release.
        </p>
        <Button asChild>
          <Link to="/shop">Return to Catalogue</Link>
        </Button>
      </div>
    );
  }

  const hasSizes = Array.isArray(product.sizes) && product.sizes.length > 0;

  const handleAddToBag = (): void => {
    if (product.stock <= 0) {
      toast.error('This piece is currently out of stock.');
      return;
    }
    if (hasSizes && !selectedSize) {
      toast.error('Please select a size before adding to your bag.');
      return;
    }
    addItem(product, quantity, selectedSize || undefined, customNote.trim() || undefined);
    toast.success(`${product.name} added to your bag`);
  };

  const handleInquirySubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    inquiryMutation.mutate({
      productId: product._id,
      customerName: inquiryName.trim(),
      customerEmail: inquiryEmail.trim(),
      customerPhone: inquiryPhone.trim() || undefined,
      requestedSize: requestedSize.trim(),
      message: inquiryMessage.trim(),
    });
  };

  return (
    <div className="bg-brand-white text-brand-navy py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-brand-grey hover:text-brand-navy transition-colors mb-10"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catalogue
        </Link>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Image Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-brand-surface border border-border">
              <img
                src={product.images[selectedImage] || product.images[0]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
              {product.badgeText && (
                <div className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-brand-border-dark bg-brand-glass px-4 py-1.5 backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5 text-brand-accent" />
                  <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-brand-white">
                    {product.badgeText}
                  </span>
                </div>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`h-20 w-20 overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                      selectedImage === idx ? 'border-brand-navy' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-3">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-grey">
                {product.category}
              </p>
              <h1 className="text-3xl font-light tracking-tight text-brand-navy sm:text-4xl">
                {product.name}
              </h1>
              <div className="flex items-baseline gap-3 pt-1">
                <span className="text-2xl font-semibold text-brand-navy">
                  {formatNaira(product.price)}
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <span className="text-sm text-brand-grey line-through">
                    {formatNaira(product.compareAtPrice)}
                  </span>
                )}
              </div>
            </div>

            <p className="text-base leading-relaxed text-brand-grey">{product.description}</p>

            {product.craftStory && (
              <div className="rounded-2xl bg-brand-surface p-5 border border-border">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand-grey mb-1.5">
                  ATELIER NOTE
                </p>
                <p className="text-sm leading-relaxed text-brand-navy">{product.craftStory}</p>
              </div>
            )}

            <Separator />

            {/* Size Selector + Custom Size Inquiry */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-brand-grey">
                  <Ruler className="h-3.5 w-3.5" />
                  Select Size
                </Label>
                <button
                  type="button"
                  onClick={() => setCustomSizeOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-navy underline underline-offset-4 hover:opacity-75 cursor-pointer"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Need a custom size?
                </button>
              </div>

              {hasSizes ? (
                <div className="flex flex-wrap gap-2.5">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={cn(
                        'rounded-full border px-4 py-2 text-xs font-medium transition-all cursor-pointer',
                        selectedSize === size
                          ? 'border-brand-navy bg-brand-navy text-brand-white'
                          : 'border-border bg-brand-surface text-brand-navy hover:border-brand-navy'
                      )}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-brand-grey">
                  Standard fit ({product.dimensions}). Need a different measurement? Send us a
                  custom size request.
                </p>
              )}

              <div className="rounded-xl border border-dashed border-border bg-brand-surface/60 px-4 py-3 flex items-center justify-between gap-3">
                <p className="text-xs text-brand-grey">
                  Don&apos;t see your neck or wrist size? Message our atelier for a custom fit.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setCustomSizeOpen(true)}
                >
                  Request Size
                </Button>
              </div>
            </div>

            <Separator />

            {/* Specifications */}
            <div className="space-y-4 text-sm">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-brand-grey">
                  Dimensions &amp; Fit
                </p>
                <p className="mt-1 text-brand-navy">{product.dimensions}</p>
              </div>

              {product.materials.length > 0 && (
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-brand-grey mb-2">
                    Materials
                  </p>
                  <ul className="space-y-2">
                    {product.materials.map((mat) => (
                      <li key={mat} className="flex items-center gap-2.5 text-brand-navy">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-lavender text-brand-navy">
                          <Check className="h-3 w-3" />
                        </span>
                        <span>{mat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <Separator />

            {/* Custom Note & Add to Bag */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="customNote">Gift or Order Note (Optional)</Label>
                <Input
                  id="customNote"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="e.g. Gift wrap note or preferred clasp..."
                />
              </div>

              <div className="flex items-center gap-4">
                <div className="inline-flex items-center rounded-full border border-border bg-brand-surface px-2 py-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 text-brand-navy hover:opacity-70 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 text-sm font-medium">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="p-2 text-brand-navy hover:opacity-70 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <Button
                  onClick={handleAddToBag}
                  disabled={product.stock <= 0}
                  size="lg"
                  className="flex-1"
                >
                  {product.stock > 0 ? 'Add to Bag' : 'Out of Stock'}
                </Button>
              </div>

              <div className="flex items-center gap-2 text-xs text-brand-grey pt-2">
                <ShieldCheck className="h-4 w-4 text-brand-accent" />
                <span>
                  {product.stock > 0
                    ? `${product.stock} pieces ready in our Lagos studio · Complimentary shipping over ₦75,000`
                    : 'Restocking soon in our next studio batch'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Size Inquiry Dialog */}
      <Dialog open={customSizeOpen} onOpenChange={setCustomSizeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request a Custom Size</DialogTitle>
            <p className="text-sm text-brand-grey">
              Send your preferred measurement for <span className="font-medium text-brand-navy">{product.name}</span>. Your message will be forwarded directly to our business email.
            </p>
          </DialogHeader>
          <form onSubmit={handleInquirySubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="inqName">Your Name</Label>
                <Input
                  id="inqName"
                  required
                  value={inquiryName}
                  onChange={(e) => setInquiryName(e.target.value)}
                  placeholder="Adaora Okafor"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="inqEmail">Your Email</Label>
                <Input
                  id="inqEmail"
                  type="email"
                  required
                  value={inquiryEmail}
                  onChange={(e) => setInquiryEmail(e.target.value)}
                  placeholder="adaora@example.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="inqPhone">Phone (Optional)</Label>
                <Input
                  id="inqPhone"
                  value={inquiryPhone}
                  onChange={(e) => setInquiryPhone(e.target.value)}
                  placeholder="+234 801 234 5678"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="inqSize">Desired Neck / Piece Size</Label>
                <Input
                  id="inqSize"
                  required
                  value={requestedSize}
                  onChange={(e) => setRequestedSize(e.target.value)}
                  placeholder='e.g. 22" (56 cm)'
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="inqMessage">Message / Special Instructions</Label>
              <Textarea
                id="inqMessage"
                required
                value={inquiryMessage}
                onChange={(e) => setInquiryMessage(e.target.value)}
                placeholder="Tell us your exact measurement or preferred clasp/drape..."
              />
            </div>

            <Button type="submit" className="w-full" disabled={inquiryMutation.isPending}>
              {inquiryMutation.isPending ? 'Sending Request...' : 'Send to Atelier Email'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
