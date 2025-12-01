# Quick Start Guide - Nivaro Backend & Frontend Integration

## ✅ What's Been Updated

Your backend is now fully configured to work with your new modern TypeScript frontend. Here's what changed:

### Backend Changes ✨

- **Enhanced Services API** - Now returns rich data with images, icons, gradients, pricing
- **Database Schema Updated** - Services table now includes visual styling data
- **7 Core Services Seeded** - Electrician, Plumber, Carpenter, Cleaner, Cook, Painter, Taxi Driver

### Frontend Setup ✨

- **API Utility Created** - `/frontend/src/lib/api.ts` - Ready-to-use API client
- **Environment Configured** - `.env.local` with API URLs
- **Docker Setup** - Dockerfile and docker-compose ready
- **TypeScript Config** - `tsconfig.json` for proper IDE support

## 🚀 Getting Started

### Start All Services (Easiest)

```bash
cd Nivaro2
docker-compose up -d --build
```

Then access:

- **Frontend**: http://localhost:5173
- **API**: http://localhost:8080
- **Email Testing**: http://localhost:8025 (MailHog)

Wait 10-15 seconds for services to start up completely.

### Manual Start (If Docker Issues)

**Terminal 1 - Frontend:**

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

**Terminal 2 - Backend Services:**

```bash
cd services/booking-service
npm install
npm start
```

Services will auto-initialize databases and seed data.

## 📝 Using the API in Components

### Import the API client:

```tsx
import { servicesApi, authApi, bookingsApi } from "@/lib/api";
```

### Example 1: Get Services

```tsx
const response = await servicesApi.getAll();
console.log(response.services); // Array of services with images, pricing, etc.
```

### Example 2: Register User

```tsx
const result = await authApi.register({
  name: "John Doe",
  email: "john@example.com",
  password: "password123",
  role: "user",
});

localStorage.setItem("auth_token", result.token);
```

### Example 3: Create Booking

```tsx
const booking = await bookingsApi.create({
  service_id: 1,
  helper_id: 5,
  scheduled_at: "2025-11-15T10:00:00Z",
  notes: "Please arrive on time",
});
```

## 🔧 Available API Endpoints

| Method | Endpoint             | Authentication | Purpose          |
| ------ | -------------------- | -------------- | ---------------- |
| GET    | `/api/services`      | ❌             | Get all services |
| POST   | `/api/auth/register` | ❌             | Create account   |
| POST   | `/api/auth/login`    | ❌             | Login user       |
| GET    | `/api/users/me`      | ✅             | Get profile      |
| PUT    | `/api/users/me`      | ✅             | Update profile   |
| GET    | `/api/bookings`      | ✅             | Get my bookings  |
| POST   | `/api/bookings`      | ✅             | Create booking   |

_(✅ = requires Authorization header with JWT token)_

## 🗄️ Database Schema

All data is automatically created on first run:

**Services Table** (7 pre-loaded):

- id, name, description, price_cents, icon, image_url, gradient, bg_color, icon_color

**Users Table**:

- id, name, email, password_hash, role, address, location_lat, location_lng

**Helpers Table** (Providers):

- id, service_id, name, bio, fee_cents, rating, experience_years, user_id

**Bookings Table**:

- id, user_id, service_id, helper_id, scheduled_at, notes, status

## 🔐 Authentication

1. **Register**: `/api/auth/register`
2. **Login**: `/api/auth/login` (returns JWT token)
3. **Store Token**: `localStorage.setItem('auth_token', token)`
4. **Use Token**: All protected requests include `Authorization: Bearer {token}`

Token validity: 7 days

## 🛠️ Troubleshooting

### Services not starting?

```bash
# Reset everything
docker-compose down -v
docker-compose up -d --build
```

### API returning 401?

- Make sure you're logged in
- Check token is saved in localStorage: `localStorage.getItem('auth_token')`
- Token might be expired

### Database errors?

- Ensure PostgreSQL is running
- Check DB credentials in `.env`
- Check Docker logs: `docker logs nivaro2-booking-service-1`

## 📚 Next Steps

1. **Update ServiceCategories.tsx** to fetch from API instead of hardcoded data
2. **Add Login/Register pages** - Use the API for authentication
3. **Implement booking flow** - Connect to booking endpoints
4. **Add user dashboard** - Show bookings and profile
5. **Test all flows** - Ensure API integration works

## 💡 Tips

- All prices are in **cents** (e.g., 1500 = ₹15)
- Frontend runs on **5173**, API on **8080** (handled automatically)
- Dates use **ISO 8601** format: `2025-11-15T10:00:00Z`
- CORS is configured to work locally
- JWT tokens are stored in localStorage, automatically added to requests

## 📞 Support

Check logs with:

```bash
docker logs nivaro2-frontend-1
docker logs nivaro2-api-gateway-1
docker logs nivaro2-booking-service-1
```

Or run individual services manually to see console output.

---

**Status**: ✅ Backend fully configured and ready for frontend integration!
