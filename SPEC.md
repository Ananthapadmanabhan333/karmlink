# KarmLink MVP - Worker Operating System Specification

## 1. Concept & Vision

KarmLink is a mobile-first platform digitizing India's informal ironing workforce. It creates verifiable digital identities, enables job discovery, tracks earnings, and builds Work Scores for financial inclusion. The experience feels like a trusted neighborhood directory meets modern fintech - warm, accessible, and empowering.

## 2. Design Language

### Aesthetic Direction
Inspired by Indian UPI apps and WhatsApp - familiar patterns for low-digital-literacy users. High contrast, large touch targets, icon-driven with minimal text.

### Color Palette
- **Primary**: `#1E40AF` (Trust Blue - reliability, professionalism)
- **Secondary**: `#059669` (Success Green - earnings, positive actions)
- **Accent**: `#F59E0B` (Warm Amber - ratings, highlights)
- **Background**: `#F8FAFC` (Soft White)
- **Surface**: `#FFFFFF` (Pure White cards)
- **Text Primary**: `#1E293B` (Dark Slate)
- **Text Secondary**: `#64748B` (Muted Gray)
- **Error**: `#DC2626` (Alert Red)
- **Border**: `#E2E8F0` (Subtle Gray)

### Typography
- **Primary Font**: `Inter` (clean, highly legible)
- **Fallback**: `system-ui, sans-serif`
- **Scale**: 12px (small), 14px (body), 16px (emphasis), 20px (headings), 28px (hero)
- **Weight**: 400 (regular), 500 (medium), 700 (bold)

### Spatial System
- **Base unit**: 4px
- **Spacing scale**: 4, 8, 12, 16, 24, 32, 48, 64px
- **Border radius**: 8px (cards), 12px (buttons), 9999px (pills/avatars)
- **Touch targets**: Minimum 48px × 48px

### Motion Philosophy
- **Duration**: 150ms (micro), 300ms (standard), 500ms (emphasis)
- **Easing**: `cubic-bezier(0.4, 0, 0.2, 1)`
- **Principles**: Immediate feedback on touch, smooth state transitions, no decorative animation

### Visual Assets
- **Icons**: Lucide React (consistent stroke width, recognizable)
- **Avatars**: Initials-based with gradient backgrounds
- **Empty states**: Simple illustrations with action prompts

## 3. Layout & Structure

### Page Architecture
```
├── Worker App
│   ├── Splash → OTP Login
│   ├── Onboarding (Name, Location, Services, Pricing)
│   ├── Dashboard (Home)
│   ├── Job Requests
│   ├── My Jobs (History)
│   ├── Earnings
│   └── Profile
│
├── Customer App
│   ├── Splash → OTP Login
│   ├── Home (Location-based discovery)
│   ├── Worker Details
│   ├── Booking Flow
│   ├── My Bookings
│   └── Profile
│
└── Admin Panel
    ├── Dashboard (Analytics)
    ├── Workers Management
    ├── Jobs Overview
    └── Settings
```

### Responsive Strategy
- Mobile-first (375px baseline)
- Tablet adaptation (768px)
- Desktop for admin panel only (1024px+)

## 4. Features & Interactions

### Authentication Flow
1. Enter phone number
2. Receive OTP (simulated in MVP)
3. Verify OTP → Create/Session token
4. First-time → Onboarding wizard

### Worker Features
- **Dashboard**: Shows Work Score (prominent), daily earnings, active jobs count, rating
- **Job Requests**: Accept/Decline with customer details, location, time
- **Job Completion**: Mark complete → Prompt for review
- **Earnings**: Daily/weekly/monthly breakdown, withdrawal option (placeholder)
- **Profile**: Edit details, service area, pricing

### Customer Features
- **Discovery**: List of nearby workers with ratings, distance, pricing
- **Worker Card**: Photo, name, rating, price, distance, Work Score badge
- **Booking**: Select worker → Pick date/time → Confirm → Get confirmation
- **Post-Service**: Rate worker (1-5 stars) + optional feedback
- **My Bookings**: View history, re-book favorite workers

### Admin Features
- **Dashboard**: Total workers, active jobs, revenue, new signups
- **Worker Management**: View details, verify/approve, suspend
- **Job Tracking**: All bookings with status, location
- **Analytics**: Charts for growth, earnings trends

### Work Score Algorithm
```
Work Score = (Jobs Completed × 2) + (Average Rating × 5) + Consistency Bonus

Consistency Bonus:
- +10 if ≥5 active days in past 7 days
- +20 if active every day in past 7 days
```

## 5. Component Inventory

### Button
- **States**: default, hover (scale 1.02), active (scale 0.98), disabled (opacity 0.5), loading (spinner)
- **Variants**: primary (filled), secondary (outlined), ghost (text only), destructive (red)
- **Sizes**: sm (36px), md (44px), lg (52px)

### Input
- **States**: default, focus (ring), error (red border + message), disabled
- **Types**: text, phone, otp, textarea
- **Features**: Label, helper text, character count, clear button

### Card
- **Variants**: elevated (shadow), outlined (border), interactive (hover state)
- **Structure**: Header (optional), body, footer (optional)

### Badge
- **Variants**: rating (amber), status (blue/green/red), score (gradient)
- **Sizes**: sm, md

### Avatar
- **Types**: image, initials-only
- **Sizes**: sm (32px), md (48px), lg (64px), xl (96px)
- **Fallback**: Gradient background with initials

### Bottom Navigation (Mobile)
- **Items**: 4-5 icons with labels
- **States**: active (filled icon, primary color), inactive (outline, gray)
- **Behavior**: Fixed position, safe area padding

### Modal
- **Types**: bottom sheet (mobile), centered (desktop)
- **Features**: Backdrop, close button, title, scrollable content

### Toast
- **Types**: success (green), error (red), info (blue), warning (amber)
- **Position**: Top center (mobile), top right (desktop)
- **Duration**: 3 seconds auto-dismiss

### Skeleton
- **Usage**: Loading states for cards, lists, profile
- **Animation**: Shimmer effect

## 6. Technical Approach

### Backend Architecture
```
/server
├── src/
│   ├── config/         # Database, env config
│   ├── controllers/    # Route handlers
│   ├── middleware/     # Auth, validation, error handling
│   ├── models/         # Mongoose schemas
│   ├── routes/         # Express routes
│   ├── services/       # Business logic
│   └── utils/          # Helpers
├── package.json
└── server.js
```

### API Design

#### Authentication
```
POST /api/auth/request-otp    → { phone } → { message, otp } (dev mode)
POST /api/auth/verify-otp     → { phone, otp } → { token, user }
POST /api/auth/refresh-token  → { token } → { token }
```

#### Workers
```
GET    /api/workers           → List workers (filter by location)
GET    /api/workers/:id       → Worker details
PUT    /api/workers/:id       → Update profile
GET    /api/workers/:id/jobs  → Worker job history
GET    /api/workers/:id/earnings → Earnings breakdown
```

#### Jobs/Bookings
```
POST   /api/jobs              → Create booking
GET    /api/jobs              → List jobs (my bookings / job requests)
GET    /api/jobs/:id          → Job details
PUT    /api/jobs/:id          → Update status (accept, decline, complete)
POST   /api/jobs/:id/rate     → Submit rating
```

#### Admin
```
GET    /api/admin/dashboard   → Stats overview
GET    /api/admin/workers     → All workers with filters
PUT    /api/admin/workers/:id → Verify/manage worker
GET    /api/admin/jobs        → All jobs
```

### Data Models

#### User
```javascript
{
  _id: ObjectId,
  phone: String (unique, indexed),
  role: Enum['worker', 'customer', 'admin'],
  name: String,
  avatar: String,
  createdAt: Date,
  updatedAt: Date
}
```

#### WorkerProfile
```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: User),
  serviceType: String,
  location: {
    type: 'Point',
    coordinates: [Number],
    address: String,
    city: String
  },
  pricing: {
    perShirt: Number,
    perPant: Number,
    minimum: Number
  },
  workScore: Number,
  jobsCompleted: Number,
  totalEarnings: Number,
  rating: {
    average: Number,
    count: Number
  },
  activeDays: [Number], // 0-6 (Sun-Sat)
  isVerified: Boolean,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

#### Job
```javascript
{
  _id: ObjectId,
  customer: ObjectId (ref: User),
  worker: ObjectId (ref: User),
  status: Enum['pending', 'accepted', 'completed', 'cancelled'],
  scheduledDate: Date,
  scheduledTime: String,
  address: String,
  items: [{
    type: String, // shirt, pant, other
    quantity: Number
  }],
  totalAmount: Number,
  rating: {
    stars: Number,
    feedback: String
  },
  completedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Frontend Architecture
```
/client
├── src/
│   ├── app/              # Next.js App Router pages
│   ├── components/      # Reusable UI components
│   ├── lib/             # Utilities, API client
│   ├── hooks/           # Custom React hooks
│   ├── stores/          # State management
│   └── styles/          # Global styles
├── public/
├── package.json
└── next.config.js
```

### State Management
- **Server State**: React Query (TanStack Query) for API data
- **Client State**: Zustand for UI state
- **Form State**: React Hook Form with Zod validation

## 7. Deployment Architecture

### Infrastructure
- **Frontend**: Vercel (automatic deployments from main)
- **Backend**: Render (Node.js service)
- **Database**: MongoDB Atlas (M0 free tier for MVP)
- **File Storage**: Local (MVP), Cloudinary (production)

### Environment Variables
```
# Backend
MONGODB_URI=mongodb+srv://...
JWT_SECRET=...
FRONTEND_URL=https://karmlink.vercel.app

# Frontend
NEXT_PUBLIC_API_URL=https://api.karmlink.onrender.com
```

## 8. Scalability Roadmap

### Phase 2 (Months 2-3)
- Push notifications (OneSignal)
- WhatsApp integration for booking confirmations
- Payment integration (Razorpay)
- Multi-language support (Hindi, Tamil, Telugu)

### Phase 3 (Months 4-6)
- Financial services: Earned wage access
- Micro-loan eligibility based on Work Score
- Insurance partner integration
- Worker collectives/groups

### Phase 4 (Months 7-12)
- Service expansion: Laundry, plumbing, electrical
- AI-based job matching
- Fraud detection system
- Enterprise partnerships (hotels, corporate)
