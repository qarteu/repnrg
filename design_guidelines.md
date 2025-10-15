# Energy Optimization Dashboard - Design Guidelines

## Design Approach: Enterprise Analytics Platform

**Selected System**: Carbon Design System (IBM) - optimal for data-heavy, enterprise analytics applications with complex data visualization needs.

**Design Philosophy**: Create a professional, data-first interface that prioritizes clarity, efficiency, and analytical depth. The design should feel authoritative and trustworthy - facilities managers need confidence in the insights presented.

## Core Design Elements

### A. Color Palette

**Light Mode:**
- Background: 0 0% 98% (soft white)
- Surface: 0 0% 100% (pure white)
- Primary: 215 100% 50% (IBM Blue - trust, analytics)
- Secondary: 215 80% 35% (darker blue for hierarchy)
- Success: 142 76% 36% (energy savings indicators)
- Warning: 45 93% 47% (moderate waste alerts)
- Danger: 0 84% 60% (critical waste flags)
- Text Primary: 215 25% 15%
- Text Secondary: 215 15% 45%

**Dark Mode:**
- Background: 215 25% 8% (deep charcoal)
- Surface: 215 20% 12% (elevated charcoal)
- Primary: 215 100% 65% (brighter blue for contrast)
- Secondary: 215 85% 55%
- Success: 142 70% 45%
- Warning: 45 95% 55%
- Danger: 0 80% 65%
- Text Primary: 0 0% 95%
- Text Secondary: 215 10% 70%

### B. Typography

**Font Stack:**
- Primary: 'IBM Plex Sans' (via Google Fonts)
- Monospace: 'IBM Plex Mono' (for data/metrics)

**Type Scale:**
- Hero Heading: 2.5rem (40px) - font-bold
- Page Title: 2rem (32px) - font-semibold  
- Section Heading: 1.5rem (24px) - font-semibold
- Card Title: 1.125rem (18px) - font-medium
- Body Text: 1rem (16px) - font-normal
- Caption/Labels: 0.875rem (14px) - font-normal
- Data Display: 1.25rem (20px) - font-mono, font-semibold

### C. Layout System

**Spacing Units**: Use Tailwind units 4, 6, 8, 12, 16 for consistency
- Component padding: p-6 (cards), p-8 (sections)
- Gap between elements: gap-4 (tight), gap-6 (standard), gap-8 (loose)
- Page margins: px-8 md:px-12 lg:px-16

**Grid System:**
- Dashboard Layout: 12-column grid with sidebar
- Sidebar: 280px fixed width on desktop, collapsible on mobile
- Main Content: max-w-[1400px] mx-auto
- Card Grids: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4

### D. Component Library

**Navigation:**
- Sticky top nav bar with breadcrumbs and user controls
- Collapsible sidebar with icon-first navigation items
- Active state: primary color with subtle background highlight
- Hover: background 215 100% 95% (light) / 215 40% 18% (dark)

**Data Cards:**
- White/elevated surface with subtle border: border border-gray-200 dark:border-gray-800
- Padding: p-6
- Border radius: rounded-lg
- Hover: subtle shadow elevation (shadow-md)
- Header with icon + title + action menu

**File Upload Zone:**
- Dashed border: border-2 border-dashed
- Large drop area: min-h-[200px]
- Upload icon (cloud upload) with clear instructions
- Drag-over state: background highlight with primary color tint
- File list with progress indicators below upload zone

**Data Tables:**
- Zebra striping: subtle alternating row backgrounds
- Sticky header on scroll
- Sortable columns with arrow indicators
- Row hover: subtle highlight
- Compact density option for large datasets
- Pagination controls at bottom

**Charts & Visualizations:**
- Use Recharts or Chart.js with Carbon color palette
- Energy consumption: Line charts with area fill (primary color gradient)
- Waste indicators: Red accent markers on timeline
- Comparison: Multi-line charts with distinct colors
- Anomaly highlights: Vertical bands or markers in warning/danger colors

**Metrics Display:**
- Large metric cards with icon, value, label, and trend indicator
- Monospace font for numerical values
- Color-coded trend arrows (↑ danger for waste increase, ↓ success for decrease)
- Comparison to baseline in smaller text below

**Alerts & Badges:**
- Toast notifications for file processing status (top-right)
- Badge indicators: pill-shaped, small text
- Status badges: success (green), warning (amber), critical (red), info (blue)

**Buttons:**
- Primary: solid background with primary color
- Secondary: outline with primary color
- Ghost: text-only with primary color
- Sizes: sm (py-2 px-4), md (py-2.5 px-6), lg (py-3 px-8)

**Forms:**
- Floating labels or top-aligned labels
- Input fields: border with focus ring in primary color
- Dark mode: consistent background treatment across all inputs
- Validation: inline error messages below fields

### E. Animations

**Minimal & Purposeful:**
- Page transitions: fade-in only (duration-200)
- Data loading: skeleton loaders with subtle shimmer
- Chart rendering: stagger animations for data points (duration-300)
- NO complex scroll animations or decorative effects
- Hover states: smooth transitions (transition-colors duration-150)

## Page-Specific Guidelines

### Dashboard Home
- 4-column metric card grid at top showing key stats (total energy, predicted waste, savings, alerts)
- Primary chart area: full-width energy consumption timeline
- Secondary row: 2-column layout with waste breakdown (left) and recent alerts (right)
- Quick actions bar for uploading new data

### Data Upload Page
- Central upload zone with drag-and-drop
- File history table below showing processed files
- Processing status indicators with progress bars
- Data preview section after successful upload

### Analytics View
- Tabbed interface: Overview | Patterns | Anomalies | Reports
- Filter sidebar: date range, building section, energy type
- Exportable data tables and charts
- Comparative analysis tools with baseline overlays

### Anomaly Detection
- Timeline view with flagged incidents
- Detail cards for each anomaly with predicted vs actual comparison
- Root cause suggestions based on features (occupancy, weather, time)
- Severity indicators and estimated cost impact

## Images

No hero images required for this enterprise dashboard. Focus on:
- Data visualization as visual centerpiece
- Icon library: Lucide React or Heroicons for UI icons, custom energy-specific icons for metrics
- Empty states: Simple illustrations for "no data" scenarios (minimalist, line-art style)