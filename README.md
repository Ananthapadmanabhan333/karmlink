# KarmLink - Worker Operating System

A mobile-first platform digitizing India's informal ironing workforce. KarmLink creates verifiable digital identities, enables job discovery, tracks earnings, and builds Work Scores for financial inclusion.

![KarmLink Banner](https://via.placeholder.com/800x200/1e40af/ffffff?text=KarmLink+Worker+OS)

## Features

### Worker Module
- OTP-based signup/login
- Profile creation with location, service type, and pricing
- Dashboard with Work Score, daily earnings, and job stats
- Job request management (accept/decline)
- Job completion tracking
- Earnings breakdown

### Customer Module
- Location-based worker discovery
- Worker profile viewing with ratings and Work Scores
- Booking system with date/time selection
- Post-service rating & feedback

### Admin Panel
- Worker management (verify/approve)
- Job tracking and monitoring
- Revenue and usage analytics

### Work Score Algorithm
```
Work Score = (Jobs Completed × 2) + (Average Rating × 5) + Consistency Bonus

Consistency Bonus:
- +10 points if active ≥5 days per week
- +20 points if active every day in past week
```

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT with OTP verification

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State**: Zustand
- **Icons**: Lucide React

## Project Structure

```
karmlink/
├── server/                    # Backend API
│   ├── src/
│   │   ├── config/           # Database configuration
│   │   ├── models/            # Mongoose schemas
│   │   ├── routes/            # Express routes
│   │   ├── middleware/        # Auth middleware
│   │   └── utils/             # Helpers (OTP, JWT)
│   ├── server.js              # Entry point
│   └── package.json
│
├── client/                    # Next.js Frontend
│   ├── src/
│   │   ├── app/              # App Router pages
│   │   │   ├── login/        # Authentication
│   │   │   ├── onboarding/   # Worker onboarding
│   │   │   ├── home/         # Customer home
│   │   │   ├── bookings/     # Customer bookings
│   │   │   ├── worker/       # Worker dashboard, requests, earnings, profile
│   │   │   └── admin/        # Admin panel
│   │   ├── components/        # Reusable UI components
│   │   ├── stores/           # Zustand state
│   │   ├── lib/              # API client
│   │   └── styles/           # Global CSS
│   ├── package.json
│   └── tailwind.config.js
│
├── SPEC.md                    # Full specification
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd karmlink
```

2. **Setup Backend**
```bash
cd server
npm install

# Create .env file
cp .env.example .env

# Edit .env with your MongoDB URI
# For local: mongodb://localhost:27017/karmlink
# For Atlas: mongodb+srv://<user>:<pass>@<cluster>/karmlink
```

3. **Setup Frontend**
```bash
cd ../client
npm install

# Create .env.local file
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > .env.local
```

### Running Locally

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
# Server runs on http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
# App runs on http://localhost:3000
```

### Demo Credentials

The app uses OTP-based authentication. In development mode:
1. Enter any valid Indian phone number (10 digits starting with 6-9)
2. OTP will be logged to the server console
3. Enter the OTP to login

To create an admin account:
1. Register a new user
2. Manually update the user's role in MongoDB:
```javascript
db.users.updateOne({ phone: "YOUR_PHONE" }, { $set: { role: "admin" } })
```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/request-otp` | Request OTP |
| POST | `/api/auth/verify-otp` | Verify OTP & get token |
| POST | `/api/auth/refresh-token` | Refresh JWT |

### Workers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/workers/worker-profile` | List workers |
| GET | `/api/workers/:id` | Get worker details |
| PUT | `/api/workers/profile` | Update profile |
| GET | `/api/workers/earnings/summary` | Get earnings |

### Jobs
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/jobs` | Create booking |
| GET | `/api/jobs` | List jobs |
| GET | `/api/jobs/requests` | Worker job requests |
| PUT | `/api/jobs/:id/status` | Update job status |
| POST | `/api/jobs/:id/rate` | Rate job |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Dashboard stats |
| GET | `/api/admin/workers` | List all workers |
| PUT | `/api/admin/workers/:id` | Update worker |
| GET | `/api/admin/jobs` | List all jobs |
| GET | `/api/admin/analytics` | Analytics data |

## Database Schema

### User
```javascript
{
  phone: String (unique),
  role: 'worker' | 'customer' | 'admin',
  name: String,
  avatar: String,
  createdAt: Date
}
```

### WorkerProfile
```javascript
{
  user: ObjectId (ref: User),
  serviceType: 'ironing' | 'laundry' | 'dry-cleaning',
  location: { type: 'Point', coordinates: [lng, lat], city, locality },
  pricing: { perShirt, perPant, minimum },
  workScore: Number,
  jobsCompleted: Number,
  totalEarnings: Number,
  rating: { average: Number, count: Number },
  isVerified: Boolean,
  isActive: Boolean
}
```

### Job
```javascript
{
  customer: ObjectId (ref: User),
  worker: ObjectId (ref: User),
  status: 'pending' | 'accepted' | 'in-progress' | 'completed' | 'cancelled',
  scheduledDate: Date,
  scheduledTime: String,
  address: String,
  items: [{ type, quantity }],
  totalAmount: Number,
  rating: { stars, feedback },
  completedAt: Date
}
```

## Deployment

### Backend (Render)

1. Create account at [render.com](https://render.com)
2. Connect your GitHub repository
3. Create a new Web Service:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add environment variables:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: A secure random string
   - `FRONTEND_URL`: Your Vercel app URL
5. Deploy

### Frontend (Vercel)

1. Create account at [vercel.com](https://vercel.com)
2. Import your GitHub repository
3. Configure:
   - **Framework**: Next.js
   - **Root Directory**: `client`
4. Add environment variable:
   - `NEXT_PUBLIC_API_URL`: Your Render backend URL
5. Deploy

### MongoDB Atlas Setup

1. Create account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free M0 cluster
3. Create a database user
4. Whitelist IP `0.0.0.0/0` for development
5. Get connection string and update backend `.env`

## Future Roadmap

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

## Development Guidelines

### Code Style
- Use TypeScript for type safety
- Follow existing component patterns
- Keep components small and reusable
- Use Tailwind CSS utility classes
- Minimum touch target: 48px

### Git Workflow
1. Create feature branch: `git checkout -b feature/name`
2. Commit changes: `git commit -m "feat: description"`
3. Push: `git push origin feature/name`
4. Create Pull Request

### Testing Checklist
- [ ] OTP flow works end-to-end
- [ ] Worker onboarding completes successfully
- [ ] Job booking flow works
- [ ] Job status transitions work correctly
- [ ] Work Score calculates correctly
- [ ] Admin verification works
- [ ] Responsive on mobile devices

## License

MIT License - see LICENSE file for details

## Support

For questions or support, please open an issue on GitHub.

---

Built with ❤️ for India's informal workforce
