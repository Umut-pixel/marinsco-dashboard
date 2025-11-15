# Marinsco Trading Desk

A minimalistic trading desk interface built with Next.js 15, TypeScript, and TailwindCSS. Inspired by Attio's clean UI design with Shipnext's functionality.

## Features

- ✨ **Minimalistic Design** - Clean, data-rich interface with smooth UX
- 📊 **Virtualized Tables** - High-performance tables using TanStack Table and React Virtual
- 🔄 **Resizable Panels** - Two-panel layout (Cargo & Fleet) with drag-to-resize functionality
- 🎨 **ShadCN UI Components** - Beautiful, accessible components
- 🔍 **Search & Filters** - Real-time search and filtering capabilities
- 🏷️ **Status Badges & Tags** - Visual status indicators and categorization
- 📱 **Responsive Layout** - Works seamlessly across different screen sizes

## Tech Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **TailwindCSS**
- **TanStack Table** - Table management
- **TanStack Virtual** - Virtual scrolling
- **ShadCN UI** - Component library
- **Lucide React** - Icons

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm, yarn, or pnpm

### Installation

1. Install dependencies:

```bash
npm install
# or
yarn install
# or
pnpm install
```

2. Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
app/
├── layout.tsx          # Root layout
├── page.tsx            # Main trading desk page
└── globals.css         # Global styles

components/
├── ui/                 # ShadCN UI components
│   ├── button.tsx
│   ├── input.tsx
│   ├── dropdown-menu.tsx
│   └── ...
├── Sidebar.tsx         # Navigation sidebar
├── ResizablePanels.tsx # Two-panel resizable layout
├── CargoCard.tsx       # Cargo preview card
├── FleetCard.tsx       # Vessel preview card
├── CargoTable.tsx      # Cargo table columns
├── FleetTable.tsx      # Fleet table columns
├── Tag.tsx             # Tag component
└── StatusBadge.tsx     # Status badge component

lib/
├── utils.ts                # Utility functions
├── supabase/               # Supabase client helpers
├── api/                    # Data transformation helpers
├── hooks/                  # Data fetching + realtime hooks
└── types/database.ts       # Shared Supabase DTOs
```

## Key Components

### ResizablePanels
Two-panel layout that allows users to drag the divider to adjust panel widths. The left panel displays Cargo data, and the right panel displays Fleet data.

### Virtualized Tables
Tables use TanStack Virtual for efficient rendering of large datasets. Only visible rows are rendered, providing smooth scrolling performance.

### FilterBar
Search input with filter, source, and add buttons. Supports real-time search across table data.

### StatusBadge
Visual indicators for statuses like "Excellent", "Good", "Medium", "Low", and connection strengths.

## Customization

### Data & Matching
Cargo, fleet, and AI matching data are sourced from Supabase (`ShipData`, `CargoData`, `parsingdata`). Helpers under `lib/api` transform raw rows into UI-ready cards, and hooks under `lib/hooks` provide pagination, realtime updates, and lazy loading. To seed sample data locally, you can still reference `lib/mockData.ts`, but production data should flow through Supabase.

### Styling
The project uses TailwindCSS with ShadCN's design tokens. Customize colors in `app/globals.css` or `tailwind.config.ts`.

### Supabase Integration
The dashboard already consumes Supabase through paginated Next.js API routes (`app/api/cargo`, `app/api/ships`, `app/api/matches`). Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, then run `npm install @supabase/supabase-js @supabase/ssr` to activate live data.

## License

MIT

