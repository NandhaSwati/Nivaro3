# Nivaro Backend-Frontend Integration Summary

## Changes Made to Connect Frontend with Backend

### 1. **Backend Service Updates**

#### Booking Service (`/services/booking-service/src/`)

- **Enhanced `/api/services` endpoint** to return rich service data:
  - Service ID, name, description, pricing
  - UI properties: gradient, background color, icon color, icon name
  - Image URLs for each service
  - Provider count and average rating
- **Database migration** in `db.js`:

  - Added columns to `services` table:

    - `description` TEXT
    - `price_cents` INTEGER (default 15000)
    - `base_price_cents` INTEGER (default 15000)
    - `icon` TEXT
    - `image_url` TEXT
    - `gradient` TEXT
    - `bg_color` TEXT
    - `icon_color` TEXT

  - **Seeded 7 core services** with full details:
    1. Electrician - ₹150
    2. Plumber - ₹150
    3. Carpenter - ₹200
    4. Cleaner - ₹120
    5. Cook - ₹250
    6. Painter - ₹180
    7. Taxi Driver - ₹150

### 2. **Frontend Infrastructure Updates**

#### Configuration Files

- Created `frontend/.env.local`:

  - `VITE_API_URL=http://localhost:8080/api`
  - `VITE_API_BASE_URL=http://localhost:8080`

- Created `frontend/tsconfig.json` and `frontend/tsconfig.node.json`:
  - TypeScript configuration for React + Vite project
  - Proper Vite client types support

#### Docker Setup

- Created `frontend/Dockerfile`:

  - Multi-stage build for optimization
  - Node 20 Alpine base image
  - Uses `serve` to run built production app
  - Exposes port 5173

- Created `frontend/.dockerignore`:
  - Excludes node_modules, dist, .git, etc.

#### API Integration

- Created `frontend/src/lib/api.ts`:
  - API client utility with fetch-based requests
  - Automatic token injection from localStorage
  - Type-safe API methods for:
    - Services (`/services`, `/services/:id`)
    - Authentication (login, register)
    - Users profile management
    - Helpers/Providers information
    - Bookings CRUD operations
    - Listings management

### 3. **Docker Compose Configuration**

Updated `docker-compose.yml` to properly configure all services:

**Services Running:**

- **API Gateway** (port 8080): Routes requests, JWT verification
- **User Service** (port 4001): Authentication & user profiles
- **Booking Service** (port 4002): Services, bookings, helpers
- **Notification Service** (port 4003): Email notifications
- **Frontend** (port 5173): React application
- **Users DB** (port 5433): PostgreSQL for users
- **Bookings DB** (port 5434): PostgreSQL for bookings
- **MailHog** (port 8025): Email testing UI

### 4. **API Endpoints Available**

#### Services

- `GET /api/services` - Get all services with full details (icons, images, pricing)
- `GET /api/services/:id` - Get single service details
- `GET /api/services/:id/helpers` - Get providers for a service

#### Authentication

- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login and get JWT token

#### Users

- `GET /api/users/me` - Get current user profile
- `PUT /api/users/me` - Update user profile (address, location)

#### Helpers/Providers

- `GET /api/helpers/:id` - Get provider details
- `GET /api/helpers/me` - Get authenticated provider profile
- `PUT /api/helpers/me` - Update provider profile

#### Bookings

- `GET /api/bookings` - Get user's bookings
- `POST /api/bookings` - Create new booking
- `POST /api/bookings/:id/cancel` - Cancel a booking

#### Listings

- `GET /api/listings` - Get job listings from helpers
- `POST /api/listings` - Create new job listing

## How to Run

### Option 1: Docker Compose (Recommended)

```bash
cd Nivaro2
docker-compose up -d --build
```

Access at:

- Frontend: http://localhost:5173
- API Gateway: http://localhost:8080
- MailHog (email testing): http://localhost:8025

### Option 2: Manual Setup

#### Start Databases

```bash
# Create PostgreSQL databases
createdb users_db
createdb bookings_db
```

#### Start Backend Services

```bash
# Terminal 1: User Service
cd services/user-service
npm install
npm start

# Terminal 2: Booking Service
cd services/booking-service
npm install
npm start

# Terminal 3: Notification Service
cd services/notification-service
npm install
npm start

# Terminal 4: API Gateway
cd services/api-gateway
npm install
npm start

# Terminal 5: Frontend
cd frontend
npm install
npm run dev
```

## Integration Points

### Frontend Components Can Now:

1. Fetch services with `servicesApi.getAll()`
2. Register/login users with `authApi.register()` and `authApi.login()`
3. Fetch user profile with `usersApi.getMe()`
4. Create bookings with `bookingsApi.create()`
5. Manage listings with `listingsApi`

### Service Data Structure

Each service includes:

```json
{
  "id": 1,
  "name": "Electrician",
  "description": "Wiring, switches, electrical repairs",
  "price_cents": 15000,
  "base_price_cents": 15000,
  "icon": "Zap",
  "image_url": "https://...",
  "gradient": "from-yellow-400 to-orange-500",
  "bg_color": "bg-yellow-50",
  "icon_color": "text-yellow-600",
  "provider_count": 2,
  "avg_rating": 4.7
}
```

## Next Steps

1. **Update Frontend Components** to fetch data from APIs instead of hardcoded values
2. **Implement Authentication UI** - Handle login/register forms
3. **Connect Service Cards** to use real API data
4. **Add Booking Flow** - Complete booking creation workflow
5. **Add User Profile** - Settings and booking history
6. **Testing** - Test all API endpoints and frontend flows

## Database Considerations

- All services are automatically seeded on first run
- Helper profiles are auto-created when posting listings
- Bookings are stored with helper-user relationships
- All timestamps use TIMESTAMPTZ for timezone support

## Environment Variables

Create a `.env` file in the project root:

```
JWT_SECRET=devsecret
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
```

## Notes

- JWT tokens are valid for 7 days
- All prices are stored in cents (e.g., 15000 = ₹150)
- CORS is configured to accept frontend at localhost:5173
- API Gateway forwards requests with user headers (x-user-id, x-user-email, x-user-name)
