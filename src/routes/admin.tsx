import React, { useEffect, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  FileText,
  LogOut,
  Mail,
  MapPin,
  Package,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Ruler,
  ShieldCheck,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { formatNaira } from '@/lib/utils';
import type {
  BrandInfo,
  CustomSizeRequest,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  ProductPayload,
} from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';

export const Route = createFileRoute('/admin')({
  component: AdminPage,
});

const EMPTY_FORM: ProductPayload = {
  name: '',
  category: 'Necklaces',
  price: 25000,
  compareAtPrice: undefined,
  description: '',
  craftStory: '',
  materials: [],
  dimensions: 'Standard Artisan Fit',
  sizes: ['14" (35 cm)', '16" (40 cm)', '18" (45 cm)'],
  colors: [],
  images: [],
  stock: 10,
  featured: false,
  isAvailable: true,
  badgeText: '',
};

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'paid',
  'crafting',
  'shipped',
  'delivered',
  'cancelled',
];

const INQUIRY_STATUSES: Array<CustomSizeRequest['status']> = ['new', 'replied', 'closed'];

function AdminPage(): React.ReactElement {
  const { admin, isLoading: authLoading, login, logout } = useAuth();
  const queryClient = useQueryClient();

  const [loginEmail, setLoginEmail] = useState('admin@craftsbyfadeson.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'inquiries' | 'about'>(
    'products'
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductPayload>(EMPTY_FORM);
  const [materialsText, setMaterialsText] = useState('');
  const [sizesText, setSizesText] = useState('');
  const [colorsText, setColorsText] = useState('');
  const [imagesText, setImagesText] = useState('');

  // Confirmation email viewer dialog
  const [emailModalOrder, setEmailModalOrder] = useState<Order | null>(null);

  // About / Brand form state
  const [storyTitle, setStoryTitle] = useState('');
  const [storyContent, setStoryContent] = useState('');
  const [ceoName, setCeoName] = useState('');
  const [ceoTitle, setCeoTitle] = useState('');
  const [ceoBio, setCeoBio] = useState('');
  const [ceoQuote, setCeoQuote] = useState('');
  const [ceoPortraitUrl, setCeoPortraitUrl] = useState('');
  const [ceoEmail, setCeoEmail] = useState('');
  const [ceoInstagram, setCeoInstagram] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [atelierLocation, setAtelierLocation] = useState('');

  const { data: brand } = useQuery({
    queryKey: ['brand'],
    queryFn: api.getBrandInfo,
    enabled: Boolean(admin),
  });

  useEffect(() => {
    if (brand) {
      setStoryTitle(brand.storyTitle || '');
      setStoryContent(brand.storyContent || '');
      setCeoName(brand.ceo?.name || '');
      setCeoTitle(brand.ceo?.title || '');
      setCeoBio(brand.ceo?.bio || '');
      setCeoQuote(brand.ceo?.quote || '');
      setCeoPortraitUrl(brand.ceo?.portraitUrl || '');
      setCeoEmail(brand.ceo?.email || '');
      setCeoInstagram(brand.ceo?.instagram || '');
      setContactEmail(brand.contactEmail || '');
      setContactPhone(brand.contactPhone || '');
      setAtelierLocation(brand.atelierLocation || '');
    }
  }, [brand]);

  const { data: products = [] } = useQuery({
    queryKey: ['admin', 'products'],
    queryFn: () => api.getProducts({ includeUnavailable: true }),
    enabled: Boolean(admin),
  });

  const { data: orders = [] } = useQuery({
    queryKey: ['admin', 'orders'],
    queryFn: api.getOrders,
    enabled: Boolean(admin),
  });

  const { data: inquiries = [] } = useQuery({
    queryKey: ['admin', 'inquiries'],
    queryFn: api.getCustomSizeRequests,
    enabled: Boolean(admin),
  });

  const categoryOptions = brand?.categories || [
    'Necklaces',
    'Bracelets',
    'Earrings',
    'Waist Beads',
    'Anklets',
    'Sets',
  ];

  const saveProductMutation = useMutation({
    mutationFn: (payload: ProductPayload) =>
      editingId ? api.updateProduct(editingId, payload) : api.createProduct(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      setDialogOpen(false);
      toast.success(editingId ? 'Product updated successfully' : 'New product added to catalogue');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteProductMutation = useMutation({
    mutationFn: api.deleteProduct,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product removed');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const updateOrderStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      api.updateOrderStatus(id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      toast.success('Order delivery status updated');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const verifyPaymentMutation = useMutation({
    mutationFn: (reference: string) => api.verifyOrder(reference),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      if (res.verified) {
        toast.success(
          res.alreadyConfirmed
            ? 'Payment was already confirmed.'
            : 'Payment verified! Confirmation email processed.'
        );
      } else {
        toast.info(res.message || `Status: ${res.paystackStatus}`);
      }
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const updateInquiryStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: CustomSizeRequest['status'] }) =>
      api.updateCustomSizeRequestStatus(id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'inquiries'] });
      toast.success('Inquiry status updated');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const updateBrandMutation = useMutation({
    mutationFn: (payload: Partial<BrandInfo>) => api.updateBrandInfo(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['brand'] });
      toast.success('About Us & Founder details saved to MongoDB');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleLogin = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setLoggingIn(true);
    try {
      await login(loginEmail, loginPassword);
      toast.success('Welcome back to CraftsByFadeson Admin Studio');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const openCreateModal = (): void => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setMaterialsText('');
    setSizesText(EMPTY_FORM.sizes.join(', '));
    setColorsText('');
    setImagesText('');
    setDialogOpen(true);
  };

  const openEditModal = (product: Product): void => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      category: product.category,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      description: product.description,
      craftStory: product.craftStory,
      materials: product.materials,
      dimensions: product.dimensions,
      sizes: product.sizes || [],
      colors: product.colors,
      images: product.images,
      stock: product.stock,
      featured: product.featured,
      isAvailable: product.isAvailable,
      badgeText: product.badgeText || '',
    });
    setMaterialsText(product.materials.join(', '));
    setSizesText((product.sizes || []).join(', '));
    setColorsText(product.colors.join(', '));
    setImagesText(product.images.join('\n'));
    setDialogOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent): void => {
    e.preventDefault();
    const payload: ProductPayload = {
      ...form,
      materials: materialsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      sizes: sizesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      colors: colorsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      images: imagesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      badgeText: form.badgeText?.trim() || undefined,
    };
    saveProductMutation.mutate(payload);
  };

  const handleSaveBrand = (e: React.FormEvent): void => {
    e.preventDefault();
    updateBrandMutation.mutate({
      storyTitle: storyTitle.trim(),
      storyContent: storyContent.trim(),
      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim(),
      atelierLocation: atelierLocation.trim(),
      ceo: {
        name: ceoName.trim(),
        title: ceoTitle.trim(),
        bio: ceoBio.trim(),
        quote: ceoQuote.trim(),
        portraitUrl: ceoPortraitUrl.trim(),
        email: ceoEmail.trim(),
        instagram: ceoInstagram.trim(),
      },
    });
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-md px-6 py-28 text-center text-brand-grey">
        Verifying admin session...
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="bg-brand-white py-20 md:py-28">
        <div className="mx-auto max-w-md px-6">
          <Card className="border-border bg-brand-surface">
            <CardHeader className="space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-navy text-brand-accent">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <CardTitle className="text-2xl font-light">Admin Atelier Sign In</CardTitle>
              <p className="text-sm text-brand-grey">
                Sign in to manage products, sizes, orders, confirmation emails, and About Us info.
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="adminEmail">Admin Email</Label>
                  <Input
                    id="adminEmail"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="adminPassword">Password</Label>
                  <Input
                    id="adminPassword"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter admin password"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loggingIn}>
                  {loggingIn ? 'Signing in...' : 'Enter Admin Studio'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const paidRevenue = orders
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="bg-brand-white py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-6 md:px-10 space-y-10">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-8 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-grey">
              ADMIN STUDIO · {admin.email}
            </p>
            <h1 className="mt-1 text-3xl font-light text-brand-navy sm:text-4xl">
              CraftsByFadeson Management
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              Add Product
            </Button>
            <Button variant="outline" onClick={logout}>
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-4">
          <Card className="bg-brand-surface">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-brand-grey">Catalogue</p>
                <p className="mt-1 text-3xl font-light text-brand-navy">{products.length}</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-lavender text-brand-navy">
                <Package className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-brand-surface">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-brand-grey">Orders</p>
                <p className="mt-1 text-3xl font-light text-brand-navy">{orders.length}</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-lavender text-brand-navy">
                <ShoppingCart className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-brand-surface">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-brand-grey">Size Requests</p>
                <p className="mt-1 text-3xl font-light text-brand-navy">{inquiries.length}</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-lavender text-brand-navy">
                <Ruler className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-brand-surface">
            <CardContent className="p-6">
              <p className="text-xs uppercase tracking-[0.14em] text-brand-grey">Paid Revenue</p>
              <p className="mt-1 text-3xl font-light text-brand-navy">{formatNaira(paidRevenue)}</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-3">
          <Button
            variant={activeTab === 'products' ? 'default' : 'outline'}
            onClick={() => setActiveTab('products')}
          >
            Products ({products.length})
          </Button>
          <Button
            variant={activeTab === 'orders' ? 'default' : 'outline'}
            onClick={() => setActiveTab('orders')}
          >
            Orders &amp; Mail ({orders.length})
          </Button>
          <Button
            variant={activeTab === 'inquiries' ? 'default' : 'outline'}
            onClick={() => setActiveTab('inquiries')}
          >
            Custom Size Inquiries ({inquiries.length})
          </Button>
          <Button
            variant={activeTab === 'about' ? 'default' : 'outline'}
            onClick={() => setActiveTab('about')}
          >
            <FileText className="h-4 w-4" />
            About &amp; Brand
          </Button>
        </div>

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <div className="grid grid-cols-1 gap-4">
            {products.map((product) => (
              <div
                key={product._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-brand-white p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="h-16 w-16 rounded-xl object-cover shrink-0 border border-border"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-brand-navy">{product.name}</p>
                      {product.featured && <Badge variant="secondary">Featured</Badge>}
                      {!product.isAvailable && <Badge variant="outline">Hidden</Badge>}
                    </div>
                    <p className="text-xs text-brand-grey mt-1">
                      {product.category} · {formatNaira(product.price)} · Stock: {product.stock}
                    </p>
                    {product.sizes && product.sizes.length > 0 && (
                      <p className="text-[11px] text-brand-grey mt-0.5">
                        Sizes: {product.sizes.join(', ')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEditModal(product)}>
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteProductMutation.mutate(product._id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-5">
            {orders.length === 0 ? (
              <div className="rounded-2xl border border-border bg-brand-surface p-10 text-center text-brand-grey">
                No customer orders placed yet.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order._id}
                  className="rounded-2xl border border-border bg-brand-white p-6 space-y-5"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <p className="text-base font-semibold text-brand-navy">
                          {order.orderNumber}
                        </p>
                        <Badge variant={order.paymentStatus === 'paid' ? 'default' : 'outline'}>
                          Payment: {order.paymentStatus.toUpperCase()}
                        </Badge>
                        {order.confirmedVia && order.confirmedVia !== 'none' && (
                          <Badge variant="secondary">via {order.confirmedVia}</Badge>
                        )}
                      </div>
                      <p className="text-sm font-medium text-brand-navy">
                        {order.customer.fullName}
                      </p>
                      <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-brand-grey">
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5" />
                          {order.customer.email}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5" />
                          {order.customer.phone}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {order.customer.address}, {order.customer.city}, {order.customer.state},{' '}
                          {order.customer.country}
                        </span>
                      </div>
                      <p className="text-[11px] text-brand-grey">
                        Paystack Ref: {order.paymentReference} · Placed:{' '}
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                      {order.customer.deliveryNote && (
                        <p className="text-xs italic text-brand-grey">
                          Delivery note: {order.customer.deliveryNote}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-lg font-semibold text-brand-navy mr-2">
                        {formatNaira(order.total)}
                      </span>
                      <Select
                        value={order.status}
                        onValueChange={(val) =>
                          updateOrderStatusMutation.mutate({
                            id: order._id,
                            status: val as OrderStatus,
                          })
                        }
                      >
                        <SelectTrigger className="w-36 h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ORDER_STATUSES.map((st) => (
                            <SelectItem key={st} value={st}>
                              {st.toUpperCase()}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      {order.paymentStatus !== 'paid' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => verifyPaymentMutation.mutate(order.paymentReference)}
                          disabled={verifyPaymentMutation.isPending}
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Verify Paystack
                        </Button>
                      )}

                      {order.confirmationEmail?.html && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEmailModalOrder(order)}
                        >
                          <Mail className="h-3.5 w-3.5" />
                          View Mail
                        </Button>
                      )}
                    </div>
                  </div>

                  <Separator />

                  {/* Order Items */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {order.items.map((item) => (
                      <div
                        key={`${item.productId}-${item.selectedSize || 'default'}`}
                        className="flex items-center gap-3 rounded-xl bg-brand-surface p-3 border border-border"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-12 w-12 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0 text-xs">
                          <p className="font-medium text-brand-navy truncate">{item.name}</p>
                          <p className="text-brand-grey">
                            {item.quantity} × {formatNaira(item.price)}
                            {item.selectedSize ? ` · ${item.selectedSize}` : ''}
                          </p>
                          {item.customNote && (
                            <p className="text-brand-grey italic truncate">{item.customNote}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* CUSTOM SIZE INQUIRIES TAB */}
        {activeTab === 'inquiries' && (
          <div className="space-y-4">
            {inquiries.length === 0 ? (
              <div className="rounded-2xl border border-border bg-brand-surface p-10 text-center text-brand-grey">
                No custom size inquiries yet.
              </div>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq._id}
                  className="rounded-2xl border border-border bg-brand-white p-6 space-y-3"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="flex items-start gap-4">
                      {inq.productImage && (
                        <img
                          src={inq.productImage}
                          alt={inq.productName}
                          className="h-14 w-14 rounded-xl object-cover shrink-0 border border-border"
                        />
                      )}
                      <div>
                        <p className="text-sm font-semibold text-brand-navy">
                          {inq.productName} — Requested Size: {inq.requestedSize}
                        </p>
                        <p className="text-xs text-brand-grey mt-0.5">
                          From: {inq.customerName} ({inq.customerEmail})
                          {inq.customerPhone ? ` · ${inq.customerPhone}` : ''}
                        </p>
                        <p className="text-[11px] text-brand-grey mt-0.5">
                          {new Date(inq.createdAt).toLocaleString()} · Email forwarded:{' '}
                          {inq.emailSent ? 'Yes (via Resend)' : 'Saved in DB'}
                        </p>
                      </div>
                    </div>

                    <Select
                      value={inq.status}
                      onValueChange={(val) =>
                        updateInquiryStatusMutation.mutate({
                          id: inq._id,
                          status: val as CustomSizeRequest['status'],
                        })
                      }
                    >
                      <SelectTrigger className="w-32 h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {INQUIRY_STATUSES.map((st) => (
                          <SelectItem key={st} value={st}>
                            {st.toUpperCase()}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <p className="rounded-xl bg-brand-surface p-4 text-sm text-brand-navy border border-border whitespace-pre-wrap">
                    {inq.message}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* ABOUT & BRAND EDITOR TAB */}
        {activeTab === 'about' && (
          <Card className="border-border bg-brand-white">
            <CardHeader>
              <CardTitle className="text-2xl font-light">Edit About Us &amp; Brand Details</CardTitle>
              <p className="text-sm text-brand-grey">
                Changes save straight to MongoDB and update the Homepage, About page, and Footer live.
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveBrand} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="storyTitle">About / Story Headline</Label>
                  <Input
                    id="storyTitle"
                    required
                    value={storyTitle}
                    onChange={(e) => setStoryTitle(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="storyContent">About Us Description</Label>
                  <Textarea
                    id="storyContent"
                    rows={5}
                    required
                    value={storyContent}
                    onChange={(e) => setStoryContent(e.target.value)}
                  />
                </div>

                <Separator />

                <h3 className="text-base font-medium text-brand-navy">Founder &amp; CEO Profile</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="ceoName">Name</Label>
                    <Input
                      id="ceoName"
                      required
                      value={ceoName}
                      onChange={(e) => setCeoName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ceoTitle">Title</Label>
                    <Input
                      id="ceoTitle"
                      required
                      value={ceoTitle}
                      onChange={(e) => setCeoTitle(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="ceoPortrait">Portrait Image URL</Label>
                    <Input
                      id="ceoPortrait"
                      required
                      value={ceoPortraitUrl}
                      onChange={(e) => setCeoPortraitUrl(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="ceoBio">Founder Bio</Label>
                    <Textarea
                      id="ceoBio"
                      rows={4}
                      required
                      value={ceoBio}
                      onChange={(e) => setCeoBio(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="ceoQuote">Founder Quote</Label>
                    <Textarea
                      id="ceoQuote"
                      rows={2}
                      required
                      value={ceoQuote}
                      onChange={(e) => setCeoQuote(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ceoEmail">Founder Email</Label>
                    <Input
                      id="ceoEmail"
                      type="email"
                      required
                      value={ceoEmail}
                      onChange={(e) => setCeoEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ceoIg">Instagram Handle</Label>
                    <Input
                      id="ceoIg"
                      required
                      value={ceoInstagram}
                      onChange={(e) => setCeoInstagram(e.target.value)}
                    />
                  </div>
                </div>

                <Separator />

                <h3 className="text-base font-medium text-brand-navy">Atelier Contact</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="contactEmail">Business Email</Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactPhone">Phone Number</Label>
                    <Input
                      id="contactPhone"
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="atelierLocation">Location</Label>
                    <Input
                      id="atelierLocation"
                      required
                      value={atelierLocation}
                      onChange={(e) => setAtelierLocation(e.target.value)}
                    />
                  </div>
                </div>

                <Button type="submit" disabled={updateBrandMutation.isPending}>
                  {updateBrandMutation.isPending ? 'Saving Changes...' : 'Save About Us & Brand'}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Add / Edit Product Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Product' : 'Add New Beaded Piece'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveProduct} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="prodName">Product Name</Label>
              <Input
                id="prodName"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={form.category}
                  onValueChange={(val) => setForm({ ...form, category: val as ProductCategory })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prodPrice">Price (₦)</Label>
                <Input
                  id="prodPrice"
                  type="number"
                  required
                  min={0}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="prodStock">Stock</Label>
                <Input
                  id="prodStock"
                  type="number"
                  required
                  min={0}
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prodBadge">Badge (Optional)</Label>
                <Input
                  id="prodBadge"
                  value={form.badgeText || ''}
                  onChange={(e) => setForm({ ...form, badgeText: e.target.value })}
                  placeholder="Signature, Bestseller..."
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prodSizes">Available Sizes (comma-separated)</Label>
              <Input
                id="prodSizes"
                value={sizesText}
                onChange={(e) => setSizesText(e.target.value)}
                placeholder='14" (35 cm), 16" (40 cm), 18" (45 cm)'
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prodDimensions">Dimensions / Fit Note</Label>
              <Input
                id="prodDimensions"
                value={form.dimensions}
                onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prodDesc">Description</Label>
              <Textarea
                id="prodDesc"
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prodMaterials">Materials (comma-separated)</Label>
              <Input
                id="prodMaterials"
                value={materialsText}
                onChange={(e) => setMaterialsText(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prodColors">Colors (comma-separated)</Label>
              <Input
                id="prodColors"
                value={colorsText}
                onChange={(e) => setColorsText(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prodImages">Image URLs (one per line)</Label>
              <Textarea
                id="prodImages"
                required
                value={imagesText}
                onChange={(e) => setImagesText(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-6 pt-2 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                <span>Featured on Home</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                />
                <span>Visible in Shop</span>
              </label>
            </div>

            <Button type="submit" className="w-full" disabled={saveProductMutation.isPending}>
              {saveProductMutation.isPending ? 'Saving...' : 'Save Product'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirmation Email Preview Dialog */}
      <Dialog
        open={Boolean(emailModalOrder)}
        onOpenChange={(open) => !open && setEmailModalOrder(null)}
      >
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Order Confirmation Mail — {emailModalOrder?.orderNumber}
            </DialogTitle>
            {emailModalOrder?.confirmationEmail && (
              <div className="text-xs text-brand-grey space-y-1 pt-1">
                <p>
                  <strong>To:</strong> {emailModalOrder.confirmationEmail.to}
                </p>
                <p>
                  <strong>Subject:</strong> {emailModalOrder.confirmationEmail.subject}
                </p>
                <p>
                  <strong>Status:</strong>{' '}
                  {emailModalOrder.confirmationEmail.status.toUpperCase()}
                  {emailModalOrder.confirmationEmail.resendId
                    ? ` (Resend ID: ${emailModalOrder.confirmationEmail.resendId})`
                    : ''}
                  {emailModalOrder.confirmationEmail.errorMessage
                    ? ` — ${emailModalOrder.confirmationEmail.errorMessage}`
                    : ''}
                </p>
              </div>
            )}
          </DialogHeader>
          {emailModalOrder?.confirmationEmail?.html && (
            <div className="rounded-xl border border-border overflow-hidden bg-brand-surface p-2">
              <iframe
                title="Order Confirmation Email Preview"
                srcDoc={emailModalOrder.confirmationEmail.html}
                className="w-full h-[540px] bg-white rounded-lg"
                sandbox=""
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
