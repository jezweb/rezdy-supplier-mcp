# Rezdy Supplier MCP Server

A Model Context Protocol (MCP) server for integrating with the Rezdy Supplier API. This server provides tools for managing products, bookings, availability, and customers through Claude.

## Features

- **Product Management**: Search, create, update, and delete products
- **Booking Management**: Search, create, quote, update, and cancel bookings
- **Availability Management**: Search, create, update, and delete availability sessions
- **Customer Management**: Search and create customers
- **Category Management**: Retrieve product categories
- **Rate Limiting**: Automatic rate limiting (100 calls/minute) with queuing
- **Environment Support**: Both staging and production environments

## Installation

```bash
npm install
npm run build
```

## Configuration

Before using the server, you need to configure it with your Rezdy API credentials:

```typescript
// Configure the server (run this first)
rezdy_configure({
  apiKey: "your-rezdy-api-key",
  environment: "staging" // or "production"
})
```

## Available Tools

### Configuration
- `rezdy_configure` - Configure API key and environment

### Product Management
- `rezdy_search_products` - Search for products
- `rezdy_create_product` - Create a new product
- `rezdy_get_product` - Get product details

### Booking Management
- `rezdy_search_bookings` - Search for bookings
- `rezdy_create_booking` - Create a new booking
- `rezdy_quote_booking` - Get booking quote without creating

### Availability Management
- `rezdy_search_availability` - Search availability sessions
- `rezdy_create_availability` - Create availability session

### Customer & Category Management
- `rezdy_search_customers` - Search customers
- `rezdy_get_categories` - Get product categories

## Usage Examples

### 1. Configure the Server
```typescript
rezdy_configure({
  apiKey: "your-api-key-here",
  environment: "staging"
})
```

### 2. Search Products
```typescript
rezdy_search_products({
  limit: 10,
  name: "Sydney Harbor",
  status: "ACTIVE"
})
```

### 3. Create a Product
```typescript
rezdy_create_product({
  name: "Sydney Harbor Cruise",
  productCode: "SHC001",
  categoryId: 1,
  price: 89.99,
  currency: "AUD",
  description: "Beautiful harbor cruise with stunning views"
})
```

### 4. Search Availability
```typescript
rezdy_search_availability({
  productId: 123,
  startTime: "2024-01-01T00:00:00Z",
  endTime: "2024-01-31T23:59:59Z"
})
```

### 5. Create a Booking
```typescript
rezdy_create_booking({
  productId: 123,
  sessionId: "session-123",
  quantities: [{ optionId: 1, value: 2 }],
  customer: {
    firstName: "John",
    lastName: "Doe",
    email: "john@example.com",
    phone: "+1234567890"
  }
})
```

## API Reference

### Product Operations
- Search products with filters (name, category, status)
- Create products with full details
- Retrieve individual product information

### Booking Operations
- Search bookings by various criteria
- Create bookings with customer information
- Get booking quotes before confirmation
- Support for custom booking fields

### Availability Operations
- Search availability sessions by date range
- Create new availability sessions
- Manage session capacity and status

### Rate Limiting
The server automatically handles Rezdy's rate limiting (100 calls per minute) by:
- Tracking request counts per minute
- Queuing requests when limit is reached
- Automatically retrying after the rate limit window

## Error Handling

The server provides comprehensive error handling:
- Validates all input parameters using Zod schemas
- Handles Rezdy API errors gracefully
- Provides clear error messages for debugging

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details