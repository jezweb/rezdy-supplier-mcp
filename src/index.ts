#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';
import { RezdyClient } from './rezdy-client.js';
import { RezdyConfigSchema } from './types.js';
import {
  SearchProductsSchema,
  CreateProductSchema,
  GetProductSchema,
  SearchBookingsSchema,
  CreateBookingSchema,
  SearchAvailabilitySchema,
  CreateAvailabilitySchema,
} from './types.js';

class RezdySupplierServer {
  private server: Server;
  private rezdyClient: RezdyClient | null = null;

  constructor() {
    this.server = new Server(
      {
        name: 'rezdy-supplier-mcp',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
    
    // Error handling
    this.server.onerror = (error) => console.error('[MCP Error]', error);
    process.on('SIGINT', async () => {
      await this.server.close();
      process.exit(0);
    });
  }

  private setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'rezdy_configure',
            description: 'Configure Rezdy API connection with API key and environment',
            inputSchema: {
              type: 'object',
              properties: {
                apiKey: {
                  type: 'string',
                  description: 'Rezdy API key',
                },
                environment: {
                  type: 'string',
                  enum: ['production', 'staging'],
                  description: 'API environment (production or staging)',
                  default: 'production',
                },
              },
              required: ['apiKey'],
            },
          },
          {
            name: 'rezdy_search_products',
            description: 'Search for products in Rezdy',
            inputSchema: {
              type: 'object',
              properties: {
                limit: { type: 'number', description: 'Maximum number of results' },
                offset: { type: 'number', description: 'Offset for pagination' },
                productCode: { type: 'string', description: 'Product code to filter by' },
                name: { type: 'string', description: 'Product name to search for' },
                categoryId: { type: 'number', description: 'Category ID to filter by' },
                status: { 
                  type: 'string', 
                  enum: ['ACTIVE', 'INACTIVE'],
                  description: 'Product status to filter by' 
                },
              },
            },
          },
          {
            name: 'rezdy_create_product',
            description: 'Create a new product in Rezdy',
            inputSchema: {
              type: 'object',
              properties: {
                name: { type: 'string', description: 'Product name' },
                productCode: { type: 'string', description: 'Unique product code' },
                categoryId: { type: 'number', description: 'Category ID' },
                shortDescription: { type: 'string', description: 'Short product description' },
                description: { type: 'string', description: 'Full product description' },
                duration: { type: 'number', description: 'Duration in minutes' },
                price: { type: 'number', description: 'Product price' },
                currency: { type: 'string', description: 'Currency code', default: 'USD' },
                status: { 
                  type: 'string',
                  enum: ['ACTIVE', 'INACTIVE'],
                  description: 'Product status',
                  default: 'ACTIVE'
                },
              },
              required: ['name', 'productCode', 'categoryId', 'price'],
            },
          },
          {
            name: 'rezdy_get_product',
            description: 'Get details of a specific product',
            inputSchema: {
              type: 'object',
              properties: {
                productId: { type: 'number', description: 'Product ID' },
              },
              required: ['productId'],
            },
          },
          {
            name: 'rezdy_search_bookings',
            description: 'Search for bookings in Rezdy',
            inputSchema: {
              type: 'object',
              properties: {
                limit: { type: 'number', description: 'Maximum number of results' },
                offset: { type: 'number', description: 'Offset for pagination' },
                bookingId: { type: 'string', description: 'Booking ID to filter by' },
                productId: { type: 'number', description: 'Product ID to filter by' },
                status: {
                  type: 'string',
                  enum: ['PENDING', 'CONFIRMED', 'CANCELLED'],
                  description: 'Booking status to filter by'
                },
                startTimeFrom: { type: 'string', description: 'Start time from (ISO format)' },
                startTimeTo: { type: 'string', description: 'Start time to (ISO format)' },
              },
            },
          },
          {
            name: 'rezdy_create_booking',
            description: 'Create a new booking in Rezdy',
            inputSchema: {
              type: 'object',
              properties: {
                productId: { type: 'number', description: 'Product ID' },
                sessionId: { type: 'string', description: 'Session ID' },
                quantities: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      optionId: { type: 'number' },
                      value: { type: 'number' },
                    },
                    required: ['optionId', 'value'],
                  },
                  description: 'Booking quantities',
                },
                customer: {
                  type: 'object',
                  properties: {
                    firstName: { type: 'string' },
                    lastName: { type: 'string' },
                    email: { type: 'string' },
                    phone: { type: 'string' },
                  },
                  required: ['firstName', 'lastName', 'email'],
                  description: 'Customer information',
                },
                fields: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      fieldId: { type: 'number' },
                      value: { type: 'string' },
                    },
                    required: ['fieldId', 'value'],
                  },
                  description: 'Additional booking fields',
                },
              },
              required: ['productId', 'sessionId', 'quantities', 'customer'],
            },
          },
          {
            name: 'rezdy_quote_booking',
            description: 'Get a quote for a booking without creating it',
            inputSchema: {
              type: 'object',
              properties: {
                productId: { type: 'number', description: 'Product ID' },
                sessionId: { type: 'string', description: 'Session ID' },
                quantities: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      optionId: { type: 'number' },
                      value: { type: 'number' },
                    },
                    required: ['optionId', 'value'],
                  },
                  description: 'Booking quantities',
                },
                customer: {
                  type: 'object',
                  properties: {
                    firstName: { type: 'string' },
                    lastName: { type: 'string' },
                    email: { type: 'string' },
                    phone: { type: 'string' },
                  },
                  required: ['firstName', 'lastName', 'email'],
                  description: 'Customer information',
                },
              },
              required: ['productId', 'sessionId', 'quantities', 'customer'],
            },
          },
          {
            name: 'rezdy_search_availability',
            description: 'Search for availability sessions',
            inputSchema: {
              type: 'object',
              properties: {
                productId: { type: 'number', description: 'Product ID' },
                startTime: { type: 'string', description: 'Start time (ISO format)' },
                endTime: { type: 'string', description: 'End time (ISO format)' },
                limit: { type: 'number', description: 'Maximum number of results' },
                offset: { type: 'number', description: 'Offset for pagination' },
              },
              required: ['productId', 'startTime', 'endTime'],
            },
          },
          {
            name: 'rezdy_create_availability',
            description: 'Create a new availability session',
            inputSchema: {
              type: 'object',
              properties: {
                productId: { type: 'number', description: 'Product ID' },
                startTime: { type: 'string', description: 'Start time (ISO format)' },
                endTime: { type: 'string', description: 'End time (ISO format)' },
                capacity: { type: 'number', description: 'Session capacity' },
                status: {
                  type: 'string',
                  enum: ['AVAILABLE', 'UNAVAILABLE'],
                  description: 'Availability status',
                  default: 'AVAILABLE'
                },
              },
              required: ['productId', 'startTime', 'endTime', 'capacity'],
            },
          },
          {
            name: 'rezdy_get_categories',
            description: 'Get all product categories',
            inputSchema: {
              type: 'object',
              properties: {},
            },
          },
          {
            name: 'rezdy_search_customers',
            description: 'Search for customers',
            inputSchema: {
              type: 'object',
              properties: {
                limit: { type: 'number', description: 'Maximum number of results' },
                offset: { type: 'number', description: 'Offset for pagination' },
                email: { type: 'string', description: 'Customer email to search for' },
              },
            },
          },
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'rezdy_configure':
            return await this.handleConfigure(args);
          case 'rezdy_search_products':
            return await this.handleSearchProducts(args);
          case 'rezdy_create_product':
            return await this.handleCreateProduct(args);
          case 'rezdy_get_product':
            return await this.handleGetProduct(args);
          case 'rezdy_search_bookings':
            return await this.handleSearchBookings(args);
          case 'rezdy_create_booking':
            return await this.handleCreateBooking(args);
          case 'rezdy_quote_booking':
            return await this.handleQuoteBooking(args);
          case 'rezdy_search_availability':
            return await this.handleSearchAvailability(args);
          case 'rezdy_create_availability':
            return await this.handleCreateAvailability(args);
          case 'rezdy_get_categories':
            return await this.handleGetCategories();
          case 'rezdy_search_customers':
            return await this.handleSearchCustomers(args);
          default:
            throw new McpError(
              ErrorCode.MethodNotFound,
              `Unknown tool: ${name}`
            );
        }
      } catch (error) {
        if (error instanceof McpError) {
          throw error;
        }
        throw new McpError(
          ErrorCode.InternalError,
          `Error executing ${name}: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    });
  }

  private async handleConfigure(args: any) {
    const config = RezdyConfigSchema.parse(args);
    this.rezdyClient = new RezdyClient(config);
    
    return {
      content: [
        {
          type: 'text',
          text: `Rezdy API configured successfully for ${config.environment} environment`,
        },
      ],
    };
  }

  private ensureClient(): RezdyClient {
    if (!this.rezdyClient) {
      throw new McpError(
        ErrorCode.InvalidRequest,
        'Rezdy client not configured. Please run rezdy_configure first.'
      );
    }
    return this.rezdyClient;
  }

  private async handleSearchProducts(args: any) {
    const client = this.ensureClient();
    const params = SearchProductsSchema.parse(args);
    const response = await client.searchProducts(params);
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(response, null, 2),
        },
      ],
    };
  }

  private async handleCreateProduct(args: any) {
    const client = this.ensureClient();
    const params = CreateProductSchema.parse(args);
    const response = await client.createProduct(params);
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(response, null, 2),
        },
      ],
    };
  }

  private async handleGetProduct(args: unknown) {
    const client = this.ensureClient();
    const { productId } = GetProductSchema.parse(args);
    const response = await client.getProduct(productId);
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(response, null, 2),
        },
      ],
    };
  }

  private async handleSearchBookings(args: any) {
    const client = this.ensureClient();
    const params = SearchBookingsSchema.parse(args);
    const response = await client.searchBookings(params);
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(response, null, 2),
        },
      ],
    };
  }

  private async handleCreateBooking(args: any) {
    const client = this.ensureClient();
    const params = CreateBookingSchema.parse(args);
    const response = await client.createBooking(params);
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(response, null, 2),
        },
      ],
    };
  }

  private async handleQuoteBooking(args: any) {
    const client = this.ensureClient();
    const params = CreateBookingSchema.parse(args);
    const response = await client.quoteBooking(params);
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(response, null, 2),
        },
      ],
    };
  }

  private async handleSearchAvailability(args: any) {
    const client = this.ensureClient();
    const params = SearchAvailabilitySchema.parse(args);
    const response = await client.searchAvailability(params);
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(response, null, 2),
        },
      ],
    };
  }

  private async handleCreateAvailability(args: any) {
    const client = this.ensureClient();
    const params = CreateAvailabilitySchema.parse(args);
    const response = await client.createAvailability(params);
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(response, null, 2),
        },
      ],
    };
  }

  private async handleGetCategories() {
    const client = this.ensureClient();
    const response = await client.getCategories();
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(response, null, 2),
        },
      ],
    };
  }

  private async handleSearchCustomers(args: any) {
    const client = this.ensureClient();
    const response = await client.searchCustomers(args);
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(response, null, 2),
        },
      ],
    };
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Rezdy Supplier MCP server running on stdio');
  }
}

const server = new RezdySupplierServer();
server.run().catch(console.error);