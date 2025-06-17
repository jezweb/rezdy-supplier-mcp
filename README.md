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

## Quick Start

### 1. Installation

First, clone and build the MCP server:

```bash
git clone https://github.com/jezweb/rezdy-supplier-mcp.git
cd rezdy-supplier-mcp
npm install
npm run build
```

### 2. Setup with Claude Desktop

Add the server to your Claude Desktop configuration:

**On macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**On Windows**: `%APPDATA%/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "rezdy-supplier": {
      "command": "node",
      "args": ["/path/to/rezdy-supplier-mcp/build/index.js"]
    }
  }
}
```

### 3. Setup with Other Editors

#### Roo (Roo.dev)
Add to your Roo configuration:
```json
{
  "mcp": {
    "servers": {
      "rezdy-supplier": {
        "command": "node",
        "args": ["/path/to/rezdy-supplier-mcp/build/index.js"]
      }
    }
  }
}
```

#### Cline (VS Code Extension)
1. Install the Cline extension in VS Code
2. Open VS Code settings (Cmd/Ctrl + ,)
3. Search for "Cline MCP"
4. Add server configuration:
```json
{
  "cline.mcp.servers": {
    "rezdy-supplier": {
      "command": "node",
      "args": ["/path/to/rezdy-supplier-mcp/build/index.js"]
    }
  }
}
```

#### Cursor
1. Open Cursor Settings
2. Navigate to Extensions > MCP
3. Add server:
```json
{
  "mcpServers": {
    "rezdy-supplier": {
      "command": "node",
      "args": ["/path/to/rezdy-supplier-mcp/build/index.js"]
    }
  }
}
```

### 4. Get Your Rezdy API Key

1. Log into your Rezdy account
2. Go to Settings > API Keys
3. Create a new API key for your application
4. Copy the API key for configuration

### 5. Configure the Server

Once connected, configure the server with your Rezdy credentials:

```
Use the rezdy_configure tool with:
- apiKey: "your-rezdy-api-key"
- environment: "staging" or "production"
```

**Example**: "Configure Rezdy with my API key abc123 for staging environment"

The assistant will run:
```typescript
rezdy_configure({
  apiKey: "abc123",
  environment: "staging"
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

## How to Use

Once configured, you can interact with Rezdy through natural language. Here are some examples:

### Getting Started
- **"Configure Rezdy with my API key abc123 for staging"**
- **"Show me all my active products"**
- **"Get categories for my products"**

### Product Management
- **"Search for products with 'tour' in the name"**
- **"Create a new product called 'Sydney Harbor Cruise' with code SHC001 for $89.99"**
- **"Show me details for product ID 123"**

### Booking Management  
- **"Find all bookings for this week"**
- **"Search for bookings for product 456"**
- **"Create a booking for John Doe (john@example.com) for product 123"**
- **"Get a quote for 2 people on session xyz123"**

### Availability Management
- **"Show availability for product 123 next week"**
- **"Create availability for product 456 tomorrow from 9am to 5pm with 20 capacity"**

### Customer Management
- **"Search for customer with email john@example.com"**
- **"Find all customers from last month"**

## Usage Examples (Technical)

If you need to see the exact tool calls, here are examples:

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

## Troubleshooting

### Common Issues

#### "Rezdy client not configured" Error
- Make sure to run the configuration step first: "Configure Rezdy with my API key..."
- Verify your API key is correct and has proper permissions

#### "Rate limit exceeded" Error  
- The server automatically handles rate limiting, but if you see this error, wait a minute and try again
- Consider reducing the frequency of requests

#### Server Not Found in Claude Desktop
- Check that the path in your `claude_desktop_config.json` is correct
- Ensure the server was built successfully (`npm run build`)
- Restart Claude Desktop after making configuration changes

#### Permission Errors
- Make sure the `build/index.js` file has execute permissions
- On Unix systems: `chmod +x build/index.js`

### Getting Help

If you encounter issues:
1. Check the [Issues page](https://github.com/jezweb/rezdy-supplier-mcp/issues)
2. Review the Rezdy API documentation
3. Verify your API key permissions in Rezdy settings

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