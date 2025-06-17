import fetch, { RequestInit } from 'node-fetch';
import {
  RezdyConfig,
  RezdyApiResponse,
  SearchProductsParams,
  CreateProductParams,
  SearchBookingsParams,
  CreateBookingParams,
  SearchAvailabilityParams,
  CreateAvailabilityParams,
} from './types.js';

export class RezdyClient {
  private config: RezdyConfig;
  private rateLimitQueue: Array<() => Promise<any>> = [];
  private rateLimitLastReset = Date.now();
  private rateLimitCount = 0;
  private readonly rateLimitMax = 100;
  private readonly rateLimitWindow = 60000; // 1 minute

  constructor(config: RezdyConfig) {
    this.config = config;
  }

  private get baseUrl(): string {
    return this.config.environment === 'staging' ? this.config.stagingUrl : this.config.baseUrl;
  }

  private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<RezdyApiResponse<T>> {
    await this.enforceRateLimit();

    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      'X-Rezdy-ApiKey': this.config.apiKey,
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json() as RezdyApiResponse<T>;
      
      if (!response.ok) {
        throw new Error(`Rezdy API Error: ${data.error?.message || response.statusText}`);
      }

      return data;
    } catch (error) {
      throw new Error(`Failed to make request to ${endpoint}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async enforceRateLimit(): Promise<void> {
    const now = Date.now();
    
    if (now - this.rateLimitLastReset > this.rateLimitWindow) {
      this.rateLimitCount = 0;
      this.rateLimitLastReset = now;
    }

    if (this.rateLimitCount >= this.rateLimitMax) {
      const waitTime = this.rateLimitWindow - (now - this.rateLimitLastReset);
      await new Promise(resolve => setTimeout(resolve, waitTime));
      this.rateLimitCount = 0;
      this.rateLimitLastReset = Date.now();
    }

    this.rateLimitCount++;
  }

  async searchProducts(params: SearchProductsParams = {}): Promise<RezdyApiResponse> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, String(value));
      }
    });

    return this.makeRequest(`/products?${queryParams.toString()}`);
  }

  async createProduct(params: CreateProductParams): Promise<RezdyApiResponse> {
    return this.makeRequest('/products', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async getProduct(productId: number): Promise<RezdyApiResponse> {
    return this.makeRequest(`/products/${productId}`);
  }

  async updateProduct(productId: number, params: Partial<CreateProductParams>): Promise<RezdyApiResponse> {
    return this.makeRequest(`/products/${productId}`, {
      method: 'PUT',
      body: JSON.stringify(params),
    });
  }

  async deleteProduct(productId: number): Promise<RezdyApiResponse> {
    return this.makeRequest(`/products/${productId}`, {
      method: 'DELETE',
    });
  }

  async searchBookings(params: SearchBookingsParams = {}): Promise<RezdyApiResponse> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, String(value));
      }
    });

    return this.makeRequest(`/bookings?${queryParams.toString()}`);
  }

  async createBooking(params: CreateBookingParams): Promise<RezdyApiResponse> {
    return this.makeRequest('/bookings', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async getBooking(bookingId: string): Promise<RezdyApiResponse> {
    return this.makeRequest(`/bookings/${bookingId}`);
  }

  async updateBooking(bookingId: string, params: Partial<CreateBookingParams>): Promise<RezdyApiResponse> {
    return this.makeRequest(`/bookings/${bookingId}`, {
      method: 'PUT',
      body: JSON.stringify(params),
    });
  }

  async cancelBooking(bookingId: string): Promise<RezdyApiResponse> {
    return this.makeRequest(`/bookings/${bookingId}/cancel`, {
      method: 'POST',
    });
  }

  async quoteBooking(params: CreateBookingParams): Promise<RezdyApiResponse> {
    return this.makeRequest('/bookings/quote', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async searchAvailability(params: SearchAvailabilityParams): Promise<RezdyApiResponse> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, String(value));
      }
    });

    return this.makeRequest(`/availability?${queryParams.toString()}`);
  }

  async createAvailability(params: CreateAvailabilityParams): Promise<RezdyApiResponse> {
    return this.makeRequest('/availability', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async updateAvailability(sessionId: string, params: Partial<CreateAvailabilityParams>): Promise<RezdyApiResponse> {
    return this.makeRequest(`/availability/${sessionId}`, {
      method: 'PUT',
      body: JSON.stringify(params),
    });
  }

  async deleteAvailability(sessionId: string): Promise<RezdyApiResponse> {
    return this.makeRequest(`/availability/${sessionId}`, {
      method: 'DELETE',
    });
  }

  async getCategories(): Promise<RezdyApiResponse> {
    return this.makeRequest('/categories');
  }

  async searchCustomers(params: { limit?: number; offset?: number; email?: string } = {}): Promise<RezdyApiResponse> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, String(value));
      }
    });

    return this.makeRequest(`/customers?${queryParams.toString()}`);
  }

  async createCustomer(params: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  }): Promise<RezdyApiResponse> {
    return this.makeRequest('/customers', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }
}