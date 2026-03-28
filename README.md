# Cal Clone Fullstack

Cal.com-inspired scheduling platform built with:

- Frontend: Next.js 16 + React 19
- Backend: Node.js + Express
- Database: MySQL

The current UI from the clone has been preserved and wired to a real backend for:

- Event type CRUD
- Availability settings
- Public booking flow
- Upcoming and past bookings
- Booking cancellation
- Double-booking prevention at the API/database level

## Project Structure

```text
cal-clone/
  src/                 # Next.js frontend
  backend/             # Express + MySQL backend
    sql/schema.sql
    sql/seed.sql
```

## Frontend Routes

- `/` marketing homepage
- `/event-types` event type management dashboard
- `/availability` availability settings
- `/bookings` bookings dashboard
- `/book/[slug]` public booking page

## Setup

### 1. Frontend env

Create `.env.local` from `.env.example`:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

### 2. Backend env

Create `backend/.env` from `backend/.env.example`:

```bash
PORT=4000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=cal_clone
CORS_ORIGIN=http://localhost:3000
```

### 3. Install dependencies

Frontend:

```bash
npm install
```

Backend:

```bash
cd backend
npm install
```

### 4. Create schema and seed data

Run these SQL files in MySQL:

- `backend/sql/schema.sql`
- `backend/sql/seed.sql`

### 5. Start both apps

Frontend:

```bash
npm run dev:frontend
```

Backend:

```bash
npm run dev:backend
```

## Assumptions

- The admin side assumes one default logged-in user.
- The public booking page currently uses a fixed May 2025 calendar presentation to preserve the clone UI.
- Availability is stored as weekly recurring rules.
- Double booking is prevented through both slot filtering and a database uniqueness constraint.

## Notes

- If you want to deploy this, the frontend should point `NEXT_PUBLIC_API_BASE_URL` to your deployed Express backend.
- Seed data creates sample event types, availability rules, and bookings for evaluation/demo purposes.
