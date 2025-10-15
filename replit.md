# Energy Optimizer - AI-Powered Analytics Dashboard

## Overview
Energy Optimizer is a full-stack web application for monitoring building energy consumption and identifying optimization opportunities using machine learning. The application processes historical energy data, weather data, and building schedules to predict energy usage and detect anomalies that indicate potential waste.

## Project Structure

### Technology Stack
- **Frontend**: React + TypeScript + Vite
- **Backend**: Express + TypeScript
- **Data Storage**: In-memory storage (MemStorage) with Drizzle ORM schema
- **ML Engine**: Custom energy prediction and anomaly detection
- **UI Components**: Shadcn UI + Radix UI + Tailwind CSS
- **Charts**: Recharts
- **File Processing**: XLSX for Excel file parsing

### Architecture
```
├── client/               # React frontend application
│   ├── src/
│   │   ├── components/   # Reusable UI components (Shadcn)
│   │   ├── pages/        # Application pages
│   │   ├── lib/          # Utilities and query client
│   │   └── hooks/        # Custom React hooks
├── server/               # Express backend
│   ├── index.ts          # Server entry point
│   ├── routes.ts         # API routes
│   ├── storage.ts        # In-memory data storage
│   ├── ml-engine.ts      # ML predictions & anomaly detection
│   └── vite.ts           # Vite dev server setup
├── shared/               # Shared types and schemas
│   └── schema.ts         # Drizzle ORM schema definitions
└── attached_assets/      # Sample data files (.xlsx, .xls)
```

## Features

### 1. Dashboard
- Real-time energy consumption monitoring
- Key metrics: Total Energy, Predicted Waste, Potential Savings, Active Alerts
- Energy consumption timeline with actual vs predicted values
- Anomaly visualization on charts

### 2. Data Upload
- Multi-file upload support
- Automatic file type detection (Historian, Schedule, Weather)
- Progress tracking and status updates
- Support for Excel files (.xlsx, .xls)

### 3. Analytics
- Hourly and weekday pattern analysis
- Temperature correlation analysis
- Waste breakdown by category
- Interactive visualizations

### 4. Anomaly Detection
- ML-based anomaly detection
- Severity classification (low, medium, high, critical)
- Cost estimation for energy waste
- Historical anomaly tracking

## API Endpoints

### Dashboard
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/dashboard/chart` - Energy chart data (30 days)

### Data Upload
- `POST /api/upload` - Upload and process files
- `GET /api/uploads` - List all file uploads

### Predictions & Anomalies
- `GET /api/predictions` - Get energy predictions
- `GET /api/anomalies` - Get all anomalies
- `GET /api/anomalies/recent` - Get recent anomalies

### Analytics
- `GET /api/analytics/patterns` - Pattern analysis
- `GET /api/analytics/waste-breakdown` - Waste breakdown

## Data Models

### Energy Records
- Timestamp, table number, year, energy value
- Supports 12 historian tables

### Weather Records
- Timestamp, temperature, humidity
- Used for correlation analysis

### Predictions
- Predicted vs actual energy values
- Residual calculations
- Hour and weekend indicators

### Anomalies
- Timestamp, actual/predicted energy
- Waste amount and severity
- Estimated cost impact

## Development Setup

### Prerequisites
- Node.js 20+
- npm

### Running Locally
```bash
# Install dependencies
npm install

# Start development server (port 5000)
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Environment Configuration
- Development runs on port 5000 (0.0.0.0)
- Vite dev server configured with HMR
- Host configured for Replit proxy (allowedHosts: true)

## Deployment
- **Type**: Autoscale (stateless web app)
- **Build Command**: `npm run build`
- **Run Command**: `npm start`
- **Port**: 5000 (only non-firewalled port)

## ML Engine

### Baseline Model
- Hour-based energy predictions
- Weekend/weekday patterns
- Temperature correlation
- Occupancy adjustments

### Anomaly Detection
- Residual-based detection (actual - predicted)
- Statistical threshold analysis
- Severity classification based on waste magnitude
- Cost estimation ($0.12/kWh rate)

## Recent Changes
- **2025-10-15**: GitHub import successfully configured for Replit
  - Fixed TypeScript configuration (jsx: react-jsx, strict: false)
  - Updated vite.config.ts to use fileURLToPath for __dirname compatibility
  - Configured Vite dev server with host: '0.0.0.0' for Replit proxy
  - Set up workflow for port 5000
  - Configured deployment settings (autoscale)
  - Installed all npm dependencies

## File Processing
The application can process three types of Excel files:
1. **Historian Tables**: Monthly energy consumption data (Table 1-12)
2. **Schedule/Activity Files**: Building occupancy and class schedules
3. **Weather Files**: Temperature and humidity data

Files are automatically detected by filename patterns and processed accordingly.

## User Preferences
- Theme support: Light and Dark modes
- Sidebar navigation for easy access
- Responsive layout with proper overflow handling

## Notes
- Uses in-memory storage (data clears on server restart)
- Sample data files included in `attached_assets/`
- All API routes properly validated with Zod schemas
- LSP type errors in storage/schema are non-blocking (strict mode disabled)
