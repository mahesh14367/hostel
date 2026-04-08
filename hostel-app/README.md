# Hostel Management System - Frontend

A comprehensive frontend application for managing hostel operations with advanced analytics, built with Next.js, TypeScript, and Tailwind CSS.

## Features

### Core Management
- **Room Management**: Create, read, update, and delete rooms with status tracking
- **Bed Management**: Manage beds within rooms, track availability and allocation
- **Tenant Management**: Complete tenant lifecycle with validation and search
- **Payment Tracking**: Record and track tenant payments with multiple payment modes
- **Food Menu Management**: Weekly meal planning with daily breakfast, lunch, and dinner
- **Complaint System**: Track and resolve tenant complaints with status updates

### Advanced Analytics
- **Dashboard**: Comprehensive overview with key metrics and visualizations
- **Database Views**: Optimized views for complex queries (tenant details, payment summary, etc.)
- **Subqueries**: Advanced filtering and data analysis
- **Stored Procedures**: Execute complex business operations
- **Business Intelligence**: Revenue projections, problematic accounts, pricing strategies

### UI/UX Features
- **Responsive Design**: Mobile-first approach with desktop optimization
- **Real-time Updates**: Live data synchronization with backend
- **Search & Filter**: Advanced filtering across all modules
- **Export Functionality**: CSV export for all data tables
- **Form Validation**: Client-side validation with error handling
- **Loading States**: Optimistic UI updates with loading indicators

## Tech Stack

- **Frontend**: Next.js 16 with App Router
- **Language**: TypeScript for type safety
- **Styling**: Tailwind CSS for utility-first styling
- **UI Components**: Custom component library with shadcn/ui inspiration
- **Charts**: Recharts for data visualization
- **Forms**: React Hook Form with Zod validation
- **HTTP Client**: Axios with interceptors
- **Notifications**: React Hot Toast
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend API server running (see backend documentation)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` and configure:
```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── dashboard/         # Dashboard with analytics
│   ├── rooms/             # Room management
│   ├── beds/              # Bed management
│   ├── tenants/           # Tenant management
│   ├── payments/          # Payment tracking
│   ├── food-menu/         # Food menu management
│   ├── complaints/        # Complaint management
│   ├── analytics/         # Advanced analytics
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page (redirects to dashboard)
│   └── globals.css       # Global styles
├── components/            # Reusable components
│   ├── ui/               # Base UI components (Button, Card, etc.)
│   ├── layout/           # Layout components (Sidebar, Header)
│   ├── forms/            # Form components for each module
│   └── charts/          # Chart components
├── lib/                  # Utilities and configurations
│   ├── api/             # API client and services
│   ├── types/           # TypeScript type definitions
│   └── utils/           # Utility functions
└── hooks/               # Custom React hooks
```

## API Integration

The frontend is designed to work with the comprehensive Hostel Management API. All API calls are handled through:

- **API Client**: Centralized HTTP client with interceptors
- **Services**: Module-specific service classes
- **Type Safety**: Full TypeScript integration with API response types

## Key Features

### Dashboard
- Real-time occupancy rates
- Revenue summaries with charts
- Quick action buttons
- Recent activity feed
- System status indicators

### Room Management
- CRUD operations for rooms
- Status tracking (available, occupied, maintenance)
- Search and filtering
- Export to CSV
- Occupancy visualization

### Tenant Management
- Complete tenant profiles
- Phone and Aadhaar validation
- Bed assignment
- Search by name, phone, or Aadhaar
- Join date tracking

### Payment Management
- Multiple payment modes (cash, online, cheque, bank transfer)
- Status tracking (pending, completed, failed)
- Revenue analytics
- Date range filtering
- Tenant payment history

### Food Menu Management
- Weekly meal planning
- Daily breakfast, lunch, dinner
- Today's menu highlight
- Menu export functionality

### Complaint Management
- Complaint registration and tracking
- Status updates (pending, in progress, resolved)
- Tenant assignment
- Priority tracking
- Resolution time analytics

### Advanced Analytics
- Database views for complex queries
- Subquery analysis
- Stored procedure execution
- Business intelligence insights
- Revenue projections
- Problematic account identification

## Responsive Design

The application is fully responsive with:

- **Mobile-first approach**: Optimized for mobile devices
- **Tablet support**: Adaptive layouts for tablets
- **Desktop experience**: Full-featured desktop interface
- **Touch-friendly**: Mobile-optimized interactions
- **Progressive enhancement**: Works across all device sizes

## License

This project is licensed under the ISC License.
