# Indian Stock Market Trading App - Design Guidelines

## Design Approach

**Selected Approach:** Reference-Based Design inspired by Zerodha Kite
**Justification:** Trading applications require information-dense interfaces where clarity, speed, and professional aesthetics drive user trust and efficiency. Zerodha Kite has set the benchmark in Indian markets with its minimalist yet powerful design.

**Key Design Principles:**
- Information hierarchy over decoration
- Speed and clarity in data presentation
- Professional, trustworthy aesthetic
- Minimal cognitive load for rapid decision-making
- Consistent patterns for muscle memory development

---

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary):**
- Background: 220 20% 12% (deep charcoal)
- Surface: 220 18% 16% (elevated cards/panels)
- Surface Hover: 220 16% 20%
- Primary: 210 100% 50% (vibrant blue for actions)
- Success: 142 76% 36% (green for gains)
- Danger: 0 84% 60% (red for losses)
- Text Primary: 0 0% 95%
- Text Secondary: 0 0% 65%
- Border: 220 15% 25%

**Light Mode:**
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Primary: 210 100% 45%
- Success: 142 71% 45%
- Danger: 0 72% 51%
- Text Primary: 220 20% 15%
- Text Secondary: 220 10% 45%
- Border: 220 15% 85%

### B. Typography

**Font Families:**
- Primary: 'Inter' (UI elements, data)
- Monospace: 'JetBrains Mono' (numbers, prices, portfolio values)

**Scale:**
- Display: 32px/600 (Dashboard headers)
- Heading: 20px/600 (Section titles)
- Body: 14px/400 (Standard text)
- Small: 12px/400 (Labels, metadata)
- Mono Large: 18px/500 (Key prices)
- Mono Regular: 14px/500 (Data tables)
- Mono Small: 12px/400 (Timestamps)

### C. Layout System

**Spacing Primitives:** Use Tailwind units of 1, 2, 3, 4, 6, 8, 12, 16
- Micro spacing (within components): 1, 2
- Component padding: 3, 4, 6
- Section spacing: 8, 12, 16
- Page margins: Desktop 8, Mobile 4

**Grid Structure:**
- Dashboard: 12-column grid with 4-gap spacing
- Main content area: max-w-screen-2xl
- Charts/Data panels: Full width within containers
- Sidebar: Fixed 280px (collapsible to 64px icon-only)

### D. Component Library

**Navigation:**
- Top Bar: Fixed header (h-14) with logo, global search, user menu
- Sidebar: Vertical navigation with icons and labels, active state with left border accent
- Bottom Nav (Mobile): Fixed bottom sheet with primary actions

**Data Display:**
- Stock Cards: Compact cards (p-3) with ticker, price, change%, mini sparkline
- Watchlist Rows: Table rows (h-12) with stock symbol, LTP, change, volume
- Portfolio Cards: Elevated surfaces showing holdings with P&L visualization
- Market Depth: Dual-column bid/ask table with color-coded quantities

**Charts:**
- Primary Chart: TradingView-style candlestick with dark grid (900px height desktop, 400px mobile)
- Indicators Overlay: Floating toolbar for MA, RSI, MACD controls
- Timeframe Selector: Horizontal tabs (1D, 1W, 1M, 3M, 1Y, All)
- Drawing Tools: Icon toolbar (line, fibonacci, trendline)

**Forms & Actions:**
- Order Panel: Fixed right panel (360px) with tabbed Buy/Sell interface
- Input Fields: Outlined style with focused border-2 in primary color
- Order Type Selector: Segmented control (Market, Limit, SL, GTT)
- Price Ladders: +/- steppers for quick price adjustment
- CTA Buttons: Full-width, h-11, rounded-lg with solid fills

**Data Tables:**
- Order Book: Striped rows with status badges
- Holdings Table: Sortable columns with aligned numerical data
- Historical Trades: Condensed rows (h-10) with timestamp, price, quantity

**Overlays:**
- Stock Detail Modal: Full-screen overlay with advanced chart and order panel
- Notification Toast: Top-right positioned, slide-in animation, 4-second auto-dismiss
- Confirmation Dialogs: Centered modal with blur backdrop

### E. Animations

**Minimal Motion Philosophy:**
- Price Updates: Subtle flash animation (200ms) - green for up, red for down
- Data Loading: Skeleton screens, no spinners except for initial page load
- Panel Transitions: Slide-in/out at 250ms ease-out
- Hover States: Scale 1.02 on cards, opacity 0.8 on icons
- **Avoid:** Excessive sliding, rotating, or bouncing animations

---

## Images

**No Hero Images:** This is a utility-focused trading application - no marketing hero sections
**Functional Graphics Only:**
- Empty State Illustrations: Simple line-art SVGs for empty watchlists/portfolios (200x200px, centered)
- Stock Logos: 32x32px company icons in watchlist and stock cards
- Chart Backgrounds: Subtle gradient overlays on positive/negative performance areas
- Tutorial Overlays: Annotated screenshots for onboarding (if implemented)

---

## Special Considerations

**Real-Time Updates:**
- WebSocket-connected price tickers with smooth number transitions
- Live order status updates without page refresh
- Auto-updating portfolio values with visual delta indicators

**Information Density:**
- Maximize data per viewport - trading dashboards should show multiple watchlists, charts, and order panels simultaneously on desktop
- Use tabbed interfaces to organize dense information without clutter
- Collapsible panels for advanced features (margin calculator, option chain)

**Mobile Optimization:**
- Bottom sheet navigation for quick stock switching
- Swipeable chart timeframes
- Simplified single-column layout with priority on chart and order placement
- Floating action button for quick trade execution

**Trust & Professionalism:**
- Consistent numerical formatting (2 decimal places for prices, always show +/- signs for changes)
- Clear order confirmation flows with summary review
- Timestamp all actions in IST with clear date formats
- Status badges with distinct colors (Pending: yellow, Executed: green, Rejected: red)