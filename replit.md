# Indian Stock Market Trading App

## Overview

A professional Indian stock market trading platform inspired by Zerodha Kite, designed for NSE and BSE stock trading. The application provides real-time market data, advanced charting capabilities, portfolio tracking, and order management with a focus on information density, speed, and professional aesthetics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build Tools**
- React 18 with TypeScript for type-safe UI development
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- TailwindCSS for utility-first styling with custom design tokens

**UI Component System**
- shadcn/ui component library (New York variant) built on Radix UI primitives
- Custom theming system supporting dark/light modes with trading-specific color palette
- Professional design inspired by Zerodha Kite with emphasis on information hierarchy
- Typography: Inter for UI elements, JetBrains Mono for numerical data

**State Management & Data Fetching**
- TanStack Query (React Query) for server state management and caching
- WebSocket integration for real-time price updates
- Custom hooks pattern for reusable logic (useWebSocket, useTheme, useToast)

**Key Features**
- Real-time stock price updates via WebSocket
- Advanced charting using lightweight-charts library
- Watchlist management with drag-and-drop support
- Portfolio tracking with P&L calculations
- Order placement system (Market, Limit, Stop-Loss orders)
- Responsive design with mobile-first approach

### Backend Architecture

**Server Framework**
- Express.js with TypeScript running on Node.js
- ESM module system for modern JavaScript features
- HTTP server with WebSocket upgrade capability

**API Design**
- RESTful endpoints for CRUD operations
- WebSocket server for real-time market data streaming
- Mock market data service simulating NSE/BSE stock updates
- In-memory storage implementation (MemStorage class)

**Data Layer**
- PostgreSQL database via Neon serverless (ACTIVE - all data persisted)
- DbStorage implementation with full CRUD operations
- Schema includes: users, watchlists, orders, holdings (with userId foreign keys ready)
- Express session management with connect-pg-simple

**Market Data Integration**
- **Upstox API Integration (ACTIVE)**: Real-world market data from NSE/BSE
  - OAuth 2.0 authentication flow implemented
  - Real-time stock quotes and historical data
  - Hybrid mode: Upstox data when connected, mock data as fallback
  - API credentials stored securely in Replit Secrets
- Mock market data service for development/testing fallback
- WebSocket server for real-time price streaming
- Support for 12+ major Indian stocks (RELIANCE, TCS, HDFC Bank, etc.)
- Market indices tracking (NIFTY 50, SENSEX, BANK NIFTY)

### Design System

**Color Palette**
- Dark mode primary with deep charcoal backgrounds (220 20% 12%)
- Semantic colors: Blue for actions, Green for gains, Red for losses
- Custom CSS variables for elevation and interaction states
- Consistent border and shadow system

**Interaction Patterns**
- Hover elevation effects for tactile feedback
- Active state visual compression
- Consistent 8px/6px/4px border radius scale
- Focus-visible states for accessibility

## External Dependencies

### Core Libraries
- **@neondatabase/serverless**: PostgreSQL driver for Neon serverless database
- **drizzle-orm**: Type-safe ORM for database operations
- **ws**: WebSocket server implementation for real-time data

### UI Framework
- **@radix-ui/***: Unstyled, accessible component primitives (20+ components)
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant styling
- **lightweight-charts**: TradingView-quality charting library

### Data Management
- **@tanstack/react-query**: Async state management and caching
- **react-hook-form**: Performant form handling
- **zod**: Runtime type validation
- **date-fns**: Date manipulation utilities

### Development Tools
- **vite**: Fast build tool and dev server
- **tsx**: TypeScript execution for Node.js
- **esbuild**: Production bundler for server code
- **@replit/vite-plugin-***: Replit-specific development enhancements

### Future Integrations
- Database: PostgreSQL via Neon (configuration ready, provisioning required)
- Real Market Data: Integration planned with NSE/BSE APIs or market data providers
- Authentication: User system schema defined, implementation pending
- Notifications: Toast system in place for user feedback