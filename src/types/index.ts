export type ProductCategory =
  | 'Necklaces'
  | 'Bracelets'
  | 'Earrings'
  | 'Waist Beads'
  | 'Anklets'
  | 'Sets';

export interface Product {
  _id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  price: number;
  compareAtPrice?: number;
  description: string;
  craftStory: string;
  materials: string[];
  dimensions: string;
  sizes: string[];
  colors: string[];
  images: string[];
  stock: number;
  featured: boolean;
  isAvailable: boolean;
  badgeText?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductPayload {
  name: string;
  category: ProductCategory;
  price: number;
  compareAtPrice?: number;
  description: string;
  craftStory?: string;
  materials: string[];
  dimensions: string;
  sizes: string[];
  colors: string[];
  images: string[];
  stock: number;
  featured: boolean;
  isAvailable: boolean;
  badgeText?: string;
}

export interface ProcessSlide {
  step: string;
  desc: string;
  image: string;
}

export interface HighlightItem {
  number: string;
  title: string;
  description: string;
  image: string;
  points: string[];
}

export interface PillarItem {
  num: string;
  title: string;
  body: string;
}

export interface FaqItem {
  id: string;
  q: string;
  a: string;
}

export interface BrandInfo {
  _id: string;
  brandName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroStatusText: string;
  heroImage: string;
  newsletterImage: string;
  storyTitle: string;
  storyContent: string;
  ceo: {
    name: string;
    title: string;
    bio: string;
    quote: string;
    portraitUrl: string;
    email: string;
    instagram: string;
  };
  stats: {
    piecesCrafted: number;
    happyClients: string;
    yearsOfCraft: string;
  };
  categories: string[];
  marqueeItems: string[];
  processSlides: ProcessSlide[];
  highlights: HighlightItem[];
  pillars: PillarItem[];
  faqs: FaqItem[];
  contactEmail: string;
  contactPhone: string;
  atelierLocation: string;
  shippingFeeFlat: number;
  freeShippingThreshold: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize?: string;
  customNote?: string;
}

export type OrderStatus = 'pending' | 'paid' | 'crafting' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  selectedSize?: string;
  customNote?: string;
}

export interface ConfirmationEmailRecord {
  to?: string;
  subject?: string;
  html?: string;
  resendId?: string;
  status: 'sent' | 'failed' | 'skipped';
  errorMessage?: string;
  sentAt?: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  customer: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    country: string;
    deliveryNote?: string;
  };
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: string;
  paymentReference: string;
  paystackAuthorizationUrl?: string;
  paymentStatus: 'pending' | 'paid' | 'failed';
  confirmedVia: 'webhook' | 'manual' | 'none';
  paidAt?: string;
  status: OrderStatus;
  confirmationEmailSent: boolean;
  confirmationEmail?: ConfirmationEmailRecord;
  createdAt: string;
}

export interface InitializeOrderPayload {
  customer: Order['customer'];
  items: Array<{
    productId: string;
    quantity: number;
    selectedSize?: string;
    customNote?: string;
  }>;
  callbackUrl?: string;
}

export interface InitializeOrderResponse {
  order: Order;
  authorizationUrl: string;
  accessCode: string;
  reference: string;
}

export interface VerifyOrderResponse {
  verified: boolean;
  alreadyConfirmed?: boolean;
  confirmedVia?: 'webhook' | 'manual' | 'none';
  emailSentNow?: boolean;
  paystackStatus?: string;
  message?: string;
  order: Order;
}

export interface CustomSizeRequest {
  _id: string;
  productId: string;
  productName: string;
  productSlug?: string;
  productImage?: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  requestedSize: string;
  message: string;
  emailSent: boolean;
  resendId?: string;
  status: 'new' | 'replied' | 'closed';
  createdAt: string;
}

export interface CustomSizeRequestPayload {
  productId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  requestedSize: string;
  message: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'admin';
}
