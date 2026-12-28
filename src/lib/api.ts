import type {
  AdminUser,
  BrandInfo,
  CustomSizeRequest,
  CustomSizeRequestPayload,
  InitializeOrderPayload,
  InitializeOrderResponse,
  Order,
  OrderStatus,
  Product,
  ProductPayload,
  VerifyOrderResponse,
} from '@/types';

const API_BASE = `https://craftsbyfadesonapi.onrender.com/api`;

export function getAdminToken(): string | null {
  return localStorage.getItem('cbf_admin_token');
}

export function setAdminToken(token: string | null): void {
  if (token) {
    localStorage.setItem('cbf_admin_token', token);
  } else {
    localStorage.removeItem('cbf_admin_token');
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAdminToken();
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(body.message || `Request failed (${res.status})`);
  }

  return res.json() as Promise<T>;
}

export const api = {
  // Products
  getProducts: (params?: {
    category?: string;
    featured?: boolean;
    search?: string;
    includeUnavailable?: boolean;
    sort?: 'latest' | 'featured';
    limit?: number;
  }): Promise<Product[]> => {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'All') query.set('category', params.category);
    if (params?.featured) query.set('featured', 'true');
    if (params?.search) query.set('search', params.search);
    if (params?.includeUnavailable) query.set('includeUnavailable', 'true');
    if (params?.sort) query.set('sort', params.sort);
    if (params?.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return request<Product[]>(`/products${qs ? `?${qs}` : ''}`);
  },
  getProduct: (idOrSlug: string): Promise<Product> => request<Product>(`/products/${idOrSlug}`),
  createProduct: (payload: ProductPayload): Promise<Product> =>
    request<Product>('/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id: string, payload: Partial<ProductPayload>): Promise<Product> =>
    request<Product>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProduct: (id: string): Promise<{ message: string; id: string }> =>
    request(`/products/${id}`, { method: 'DELETE' }),

  // Brand & Newsletter
  getBrandInfo: (): Promise<BrandInfo> => request<BrandInfo>('/brand'),
  updateBrandInfo: (payload: Partial<BrandInfo>): Promise<BrandInfo> =>
    request<BrandInfo>('/brand', { method: 'PUT', body: JSON.stringify(payload) }),
  subscribeNewsletter: (email: string): Promise<{ message: string }> =>
    request('/newsletter', { method: 'POST', body: JSON.stringify({ email }) }),

  // Orders & Paystack
  initializeOrder: (payload: InitializeOrderPayload): Promise<InitializeOrderResponse> =>
    request<InitializeOrderResponse>('/orders/initialize', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  verifyOrder: (reference: string): Promise<VerifyOrderResponse> =>
    request<VerifyOrderResponse>(`/orders/verify/${encodeURIComponent(reference)}`, {
      method: 'POST',
    }),
  trackOrder: (orderNumber: string): Promise<Order> =>
    request<Order>(`/orders/track/${encodeURIComponent(orderNumber)}`),
  getOrders: (): Promise<Order[]> => request<Order[]>('/orders'),
  updateOrderStatus: (id: string, status: OrderStatus): Promise<Order> =>
    request<Order>(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // Custom Size Requests
  createCustomSizeRequest: (
    payload: CustomSizeRequestPayload
  ): Promise<{ message: string; inquiry: CustomSizeRequest }> =>
    request('/custom-size-requests', { method: 'POST', body: JSON.stringify(payload) }),
  getCustomSizeRequests: (): Promise<CustomSizeRequest[]> =>
    request<CustomSizeRequest[]>('/custom-size-requests'),
  updateCustomSizeRequestStatus: (
    id: string,
    status: CustomSizeRequest['status']
  ): Promise<CustomSizeRequest> =>
    request<CustomSizeRequest>(`/custom-size-requests/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Admin Auth
  loginAdmin: (email: string, password: string): Promise<{ token: string; admin: AdminUser }> =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  getAdminMe: (): Promise<{ admin: AdminUser }> => request('/auth/me'),
};
