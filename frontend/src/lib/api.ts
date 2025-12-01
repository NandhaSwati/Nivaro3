/**
 * API utility for making requests to the backend
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
const AUTH_BASE_URL = import.meta.env.VITE_AUTH_URL || API_BASE_URL;

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    const token = localStorage.getItem('auth_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || `Request failed: ${response.statusText}`);
    }

    return response.json();
  }

  get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  post<T>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  put<T>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const api = new ApiClient();
// Auth client points to API gateway by default (so frontend calls /api/auth via gateway)
export const authClient = new ApiClient(AUTH_BASE_URL);

// Services API
export const servicesApi = {
  getAll: () => api.get<{ services: any[] }>('/services'),
  getById: (id: number) => api.get<{ service: any }>(`/services/${id}`),
  getHelpers: (serviceId: number) => api.get<{ helpers: any[] }>(`/services/${serviceId}/helpers`),
  create: (data: { name: string; description?: string | null; price_cents?: number; base_price_cents?: number; icon?: string | null; image_url?: string | null; gradient?: string | null; bg_color?: string | null; icon_color?: string | null }) =>
    api.post<{ service: any }>('/services', data),
};

// Auth API
export const authApi = {
  register: (data: { name: string; email: string; password: string; role?: string; phone?: string | null; address?: string | null }) =>
    api.post<{ user: any; token: string }>('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post<{ user: any; token: string }>('/auth/login', data),
};

// Users API
export const usersApi = {
  getMe: () => api.get<{ user: any }>('/users/me'),
  updateMe: (data: { address?: string; location_lat?: number; location_lng?: number }) =>
    api.put<{ user: any }>('/users/me', data),
};

// Helpers API
export const helpersApi = {
  getById: (id: number) => api.get<{ helper: any }>(`/helpers/${id}`),
  getMe: () => api.get<{ helper: any }>('/helpers/me'),
  updateMe: (data: any) => api.put<{ helper: any }>('/helpers/me', data),
};

// Bookings API
export const bookingsApi = {
  getAll: () => api.get<{ bookings: any[] }>('/bookings'),
  create: (data: {
    service_id: number;
    helper_id?: number | null;
    scheduled_at?: string | null;
    notes?: string;
    payment_method?: string | null;
    payment_status?: string | null;
    service_status?: string | null;
    amount_cents?: number | null;
    user_lat?: number | null;
    user_lng?: number | null;
  }) => api.post<{ booking: any }>('/bookings', data),
  cancel: (id: number) => api.post<{ booking: any }>(`/bookings/${id}/cancel`),
  complete: (id: number) => api.post<{ booking: any }>(`/bookings/${id}/complete`),
  updateLocation: (id: number, data: { lat: number; lng: number }) =>
    api.post<{ booking: any; meta?: { distance_meters?: number; threshold_meters?: number } }>(`/bookings/${id}/location`, data),
  getById: (id: number) => api.get<{ booking: any }>(`/bookings/${id}`),
};

// Listings API
export const listingsApi = {
  getAll: () => api.get<{ listings: any[] }>('/listings'),
  create: (data: { service_id: number; title: string; description?: string; price_cents: number; location_text?: string }) =>
    api.post<{ listing: any }>('/listings', data),
};
