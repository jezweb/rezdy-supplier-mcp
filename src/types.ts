import { z } from 'zod';

export const RezdyConfigSchema = z.object({
  apiKey: z.string(),
  baseUrl: z.string().default('https://api.rezdy.com/v1'),
  stagingUrl: z.string().default('https://api-staging.rezdy.com/v1'),
  environment: z.enum(['production', 'staging']).default('production'),
});

export type RezdyConfig = z.infer<typeof RezdyConfigSchema>;

export const SearchProductsSchema = z.object({
  limit: z.number().optional(),
  offset: z.number().optional(),
  productCode: z.string().optional(),
  name: z.string().optional(),
  categoryId: z.number().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});

export type SearchProductsParams = z.infer<typeof SearchProductsSchema>;

export const CreateProductSchema = z.object({
  name: z.string(),
  productCode: z.string(),
  categoryId: z.number(),
  shortDescription: z.string().optional(),
  description: z.string().optional(),
  duration: z.number().optional(),
  price: z.number(),
  currency: z.string().default('USD'),
  status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE'),
});

export type CreateProductParams = z.infer<typeof CreateProductSchema>;

export const SearchBookingsSchema = z.object({
  limit: z.number().optional(),
  offset: z.number().optional(),
  bookingId: z.string().optional(),
  productId: z.number().optional(),
  status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED']).optional(),
  startTimeFrom: z.string().optional(),
  startTimeTo: z.string().optional(),
});

export type SearchBookingsParams = z.infer<typeof SearchBookingsSchema>;

export const CreateBookingSchema = z.object({
  productId: z.number(),
  sessionId: z.string(),
  quantities: z.array(z.object({
    optionId: z.number(),
    value: z.number(),
  })),
  customer: z.object({
    firstName: z.string(),
    lastName: z.string(),
    email: z.string().email(),
    phone: z.string().optional(),
  }),
  fields: z.array(z.object({
    fieldId: z.number(),
    value: z.string(),
  })).optional(),
});

export type CreateBookingParams = z.infer<typeof CreateBookingSchema>;

export const SearchAvailabilitySchema = z.object({
  productId: z.number(),
  startTime: z.string(),
  endTime: z.string(),
  limit: z.number().optional(),
  offset: z.number().optional(),
});

export type SearchAvailabilityParams = z.infer<typeof SearchAvailabilitySchema>;

export const CreateAvailabilitySchema = z.object({
  productId: z.number(),
  startTime: z.string(),
  endTime: z.string(),
  capacity: z.number(),
  status: z.enum(['AVAILABLE', 'UNAVAILABLE']).default('AVAILABLE'),
});

export type CreateAvailabilityParams = z.infer<typeof CreateAvailabilitySchema>;

export const GetProductSchema = z.object({
  productId: z.number(),
});

export interface RezdyApiResponse<T = any> {
  requestId: string;
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}