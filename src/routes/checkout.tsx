import React, { useEffect, useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Lock,
  MailCheck,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useCart } from '@/context/CartContext';
import { formatNaira } from '@/lib/utils';
import type { Order } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';

export const Route = createFileRoute('/checkout')({
  component: CheckoutPage,
});

function CheckoutPage(): React.ReactElement {
  const { items, subtotal, shippingFee, total, clearCart } = useCart();
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [verifyingRef, setVerifyingRef] = useState<string | null>(null);
  const [verifyMessage, setVerifyMessage] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('Lagos');
  const [country, setCountry] = useState('Nigeria');
  const [deliveryNote, setDeliveryNote] = useState('');

  const verifyMutation = useMutation({
    mutationFn: (reference: string) => api.verifyOrder(reference),
    onSuccess: (res) => {
      setCompletedOrder(res.order);
      if (res.verified) {
        clearCart();
        setVerifyMessage(
          res.alreadyConfirmed
            ? `Payment already confirmed (${res.confirmedVia === 'webhook' ? 'Paystack webhook' : 'verification'}).`
            : 'Payment verified with Paystack! Your confirmation email has been sent.'
        );
        toast.success('Payment confirmed! Thank you for your order.');
      } else {
        setVerifyMessage(res.message || `Payment status: ${res.paystackStatus || 'pending'}`);
        toast.info(res.message || 'Payment is still pending confirmation.');
      }
      setVerifyingRef(null);
    },
    onError: (err: Error) => {
      setVerifyMessage(err.message);
      toast.error(err.message);
      setVerifyingRef(null);
    },
  });

  // Automatically verify Paystack payment when redirected back with ?reference=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('reference') || params.get('trxref');
    if (ref && !completedOrder && verifyingRef !== ref && !verifyMutation.isPending) {
      setVerifyingRef(ref);
      verifyMutation.mutate(ref);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initPaystackMutation = useMutation({
    mutationFn: api.initializeOrder,
    onSuccess: (res) => {
      toast.success('Redirecting you to Paystack secure checkout...');
      window.location.href = res.authorizationUrl;
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  if (verifyMutation.isPending && !completedOrder) {
    return (
      <div className="mx-auto max-w-xl px-6 py-28 text-center space-y-5">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-brand-navy" />
        <h1 className="text-2xl font-light text-brand-navy">Verifying your Paystack payment...</h1>
        <p className="text-sm text-brand-grey">
          Please wait a moment while we confirm your transaction and prepare your receipt email.
        </p>
      </div>
    );
  }

  if (completedOrder) {
    const isPaid = completedOrder.paymentStatus === 'paid';
    return (
      <div className="bg-brand-white py-20 md:py-28">
        <div className="mx-auto max-w-2xl px-6 md:px-10">
          <div className="rounded-2xl border border-border bg-brand-surface p-8 sm:p-12 space-y-8">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-navy text-brand-accent shrink-0">
                {isPaid ? <CheckCircle2 className="h-7 w-7" /> : <Clock className="h-7 w-7" />}
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-grey">
                  {isPaid ? 'ORDER CONFIRMED & PAID' : 'PAYMENT PENDING'}
                </p>
                <h1 className="text-2xl font-light text-brand-navy sm:text-3xl">
                  {isPaid
                    ? `Thank you, ${completedOrder.customer.fullName}`
                    : `Order ${completedOrder.orderNumber}`}
                </h1>
              </div>
            </div>

            {verifyMessage && (
              <div className="rounded-xl border border-border bg-brand-white px-4 py-3 text-xs text-brand-grey">
                {verifyMessage}
              </div>
            )}

            <div className="rounded-xl bg-brand-white border border-border p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-brand-grey">
                  Order Reference
                </p>
                <p className="text-lg font-semibold text-brand-navy mt-0.5">
                  {completedOrder.orderNumber}
                </p>
                <p className="text-[11px] text-brand-grey mt-0.5">
                  Paystack Ref: {completedOrder.paymentReference}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-brand-navy bg-brand-lavender px-3.5 py-2 rounded-full">
                <MailCheck className="h-4 w-4 shrink-0" />
                <span>
                  {completedOrder.confirmationEmailSent
                    ? `Confirmation sent to ${completedOrder.customer.email}`
                    : 'Awaiting payment confirmation'}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand-grey">
                Pieces Ordered
              </p>
              {completedOrder.items.map((item) => (
                <div
                  key={`${item.productId}-${item.selectedSize || 'default'}`}
                  className="flex items-center gap-4 text-sm py-3 border-b border-border"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-14 rounded-xl object-cover shrink-0 border border-border"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-brand-navy truncate">{item.name}</p>
                    <p className="text-xs text-brand-grey">
                      Qty: {item.quantity} × {formatNaira(item.price)}
                      {item.selectedSize ? ` · Size: ${item.selectedSize}` : ''}
                    </p>
                  </div>
                  <p className="font-medium text-brand-navy">
                    {formatNaira(item.price * item.quantity)}
                  </p>
                </div>
              ))}
              <div className="space-y-1.5 pt-2 text-sm">
                <div className="flex justify-between text-brand-grey">
                  <span>Subtotal</span>
                  <span>{formatNaira(completedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-brand-grey">
                  <span>Atelier Shipping</span>
                  <span>
                    {completedOrder.shippingFee === 0
                      ? 'Complimentary'
                      : formatNaira(completedOrder.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold text-brand-navy pt-2 border-t border-border">
                  <span>{isPaid ? 'Total Paid' : 'Total Due'}</span>
                  <span>{formatNaira(completedOrder.total)}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              {!isPaid && (
                <Button
                  type="button"
                  onClick={() => verifyMutation.mutate(completedOrder.paymentReference)}
                  disabled={verifyMutation.isPending}
                >
                  <RefreshCw className={`h-4 w-4 ${verifyMutation.isPending ? 'animate-spin' : ''}`} />
                  Re-check Payment Status
                </Button>
              )}
              <Button asChild>
                <Link to="/shop">Continue Shopping</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/">Back to Home</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-6 py-28 text-center space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-lavender text-brand-navy">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h1 className="text-3xl font-light text-brand-navy">Your bag is empty</h1>
        <p className="text-brand-grey">
          Add handcrafted beaded pieces from our catalogue before proceeding to checkout.
        </p>
        <Button asChild size="lg">
          <Link to="/shop">Explore Catalogue</Link>
        </Button>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    initPaystackMutation.mutate({
      customer: {
        fullName,
        email,
        phone,
        address,
        city,
        state: stateName,
        country,
        deliveryNote: deliveryNote.trim() || undefined,
      },
      items: items.map((i) => ({
        productId: i.product._id,
        quantity: i.quantity,
        selectedSize: i.selectedSize || undefined,
        customNote: i.customNote || undefined,
      })),
      callbackUrl: `${window.location.origin}/checkout`,
    });
  };

  return (
    <div className="bg-brand-white py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="mb-12 space-y-2">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-grey">
            ATELIER CHECKOUT
          </p>
          <h1 className="text-3xl font-light tracking-tight text-brand-navy sm:text-5xl">
            Complete your order
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left: Shipping & Paystack */}
          <div className="lg:col-span-7 space-y-10">
            <div className="rounded-2xl border border-border bg-brand-white p-6 sm:p-8 space-y-6">
              <h2 className="text-lg font-medium text-brand-navy">1. Contact &amp; Delivery</h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Adaora Okafor"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address (for confirmation receipt)</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="adaora@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234 801 234 5678"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="address">Street Address</Label>
                  <Input
                    id="address"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="14 Adeola Odeku Street, Victoria Island"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Lagos"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State / Region</Label>
                  <Input
                    id="state"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="Lagos"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="deliveryNote">Delivery Note (Optional)</Label>
                  <Textarea
                    id="deliveryNote"
                    value={deliveryNote}
                    onChange={(e) => setDeliveryNote(e.target.value)}
                    placeholder="Optional gate code, gift note, or delivery instructions..."
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-brand-white p-6 sm:p-8 space-y-4">
              <h2 className="text-lg font-medium text-brand-navy">2. Payment Method</h2>
              <div className="flex items-start gap-4 rounded-xl border border-brand-navy bg-brand-lavender/40 p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-navy text-brand-white shrink-0">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-brand-navy">Secured by Paystack</p>
                  <p className="text-xs leading-relaxed text-brand-grey">
                    Pay safely with Card, Bank Transfer, USSD, or Mobile Money on Paystack&apos;s
                    encrypted checkout page. Immediately after payment is verified, we send a full
                    confirmation email with item photos and your complete price breakdown.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 rounded-2xl border border-border bg-brand-surface p-6 sm:p-8 space-y-6">
              <h2 className="text-lg font-medium text-brand-navy">Order Summary</h2>

              <div className="space-y-4">
                {items.map(({ product, quantity, selectedSize, customNote }) => (
                  <div
                    key={`${product._id}-${selectedSize || 'default'}`}
                    className="flex items-center gap-4"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-16 w-16 rounded-xl object-cover shrink-0 border border-border"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-brand-navy truncate">{product.name}</p>
                      <p className="text-xs text-brand-grey">
                        Qty: {quantity}
                        {selectedSize ? ` · Size: ${selectedSize}` : ''}
                      </p>
                      {customNote && (
                        <p className="text-[11px] text-brand-grey truncate italic">{customNote}</p>
                      )}
                    </div>
                    <p className="text-sm font-medium text-brand-navy">
                      {formatNaira(product.price * quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-brand-grey">
                  <span>Subtotal</span>
                  <span>{formatNaira(subtotal)}</span>
                </div>
                <div className="flex justify-between text-brand-grey">
                  <span>Shipping</span>
                  <span>{shippingFee === 0 ? 'Complimentary' : formatNaira(shippingFee)}</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between text-lg font-semibold text-brand-navy">
                  <span>Total</span>
                  <span>{formatNaira(total)}</span>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={initPaystackMutation.isPending}
              >
                <Lock className="h-4 w-4" />
                {initPaystackMutation.isPending
                  ? 'Connecting to Paystack...'
                  : `Pay ${formatNaira(total)} with Paystack`}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
