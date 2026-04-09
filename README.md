# Rentify Admin Dashboard

A production-ready, full-stack Admin Dashboard for managing rental properties, reservations, financial analytics, and team communication.

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend | React | 19 |
| Build Tool | Vite | 6 |
| Styling | Tailwind CSS | 3.4 |
| Animations | Framer Motion | - |
| Charts | Recharts | - |
| Icons | Lucide React | - |
| Notifications | react-hot-toast | - |
| Backend | Node.js + Express | 5.x |
| Database | PostgreSQL | 18 |
| Auth | JWT + bcryptjs | - |

---

## Features

- **Dashboard Overview** -- Real-time stats, monthly revenue chart, property status distribution, system activity feed
- **Property Management** -- 100 properties across 40 global cities with CRUD operations
- **Reservations** -- 150 reservations with Approve/Reject/Complete actions, real-time status updates
- **Financial Analytics** -- Revenue vs Commission bar charts, transaction history with filters, gross volume tracking
- **Messaging System** -- Threaded conversations, read receipts, send messages, unread badges
- **Global Search** -- Live search across users and properties with dropdown results
- **User Profiles** -- Managed properties, reservation history, quick stats per user
- **Settings** -- Platform commission control, maintenance mode toggle, password change, profile editing
- **Authentication** -- JWT-based with protected routes, 30-day token expiry

---

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 18 (running on port **5433**)
- npm or yarn

### 1. Database Setup

```bash
# Connect to PostgreSQL on port 5433
psql -U postgres -p 5433

# Create the database
CREATE DATABASE rentify_db;
\q

# Run the schema
psql -U postgres -p 5433 -d rentify_db -f rentify-backend/scripts/database.sql
```

### 2. Backend Setup

```bash
cd rentify-backend

# Install dependencies
npm install

# Configure environment (already set up)
# .env contains: DB_PORT=5433, DB_USER=postgres, DB_PASSWORD=nestfy123, DB_NAME=rentify_db

# Seed the database (run in order)
node scripts/seedFullDatabase.js    # Users + Properties + Settings
node scripts/seedReservations.js     # Reservations + Transactions
node scripts/seedSocialSprint.js     # Admin team + Messages + Property assignments

# Start the server
npm run dev
# Backend runs on http://localhost:5000
```

### 3. Frontend Setup

```bash
cd "DAHC BOARD/rentify-admin"

# Install dependencies
npm install

# Start the dev server
npm run dev
# Frontend runs on http://localhost:5176
```

### 4. Open the Dashboard

Navigate to **http://localhost:5176/login** and sign in with any admin account below.

---

## Admin Credentials

| Name | Email | Password | Role |
|------|-------|----------|------|
| Ammar nasser mohammad al-attar | `120210622129@st.ahu.edu.jo` | `20630915` | Admin |
| Osaid yasser yahia alshiekh yousef | `120220622075@st.ahu.edu.jo` | `12345678` | Admin |
| Yazan ibrahiem jaber al-najjar | `120220612162@st.ahu.edu.jo` | `12345678` | Admin |
| Ala'a mohammad mahmoud Yousef | `120220632007@st.ahu.edu.jo` | `12345678` | Admin |
| Maya monther abdalllah shama'a | `120220612193@st.ahu.edu.jo` | `12345678` | Admin |

---

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/login` | POST | Authenticate and receive JWT |
| `/api/auth/me` | GET | Get current user profile |
| `/api/stats/overview` | GET | Dashboard aggregated stats |
| `/api/properties` | GET | List all properties |
| `/api/reservations` | GET | List all reservations with joins |
| `/api/reservations/:id` | PATCH | Update reservation status |
| `/api/financials` | GET | Financial overview and transactions |
| `/api/messages` | GET | Get conversations |
| `/api/messages/:partnerId` | GET | Get message thread |
| `/api/messages` | POST | Send a message |
| `/api/search?q=term` | GET | Global search (users + properties) |
| `/api/users/:id` | GET | User profile with properties |
| `/api/settings` | GET/PATCH | System settings |
| `/api/settings/profile` | PATCH | Update user profile |
| `/api/settings/password` | PATCH | Change password |

All endpoints except `/api/auth/login` require `Authorization: Bearer <token>` header.

---

## Project Structure

```
rentify.v3/
  rentify-backend/           # Node.js/Express API
    config/db.js             # PostgreSQL connection pool
    controllers/             # Route handlers
    middleware/auth.js        # JWT authentication
    migrations/              # SQL schema migrations
    routes/                  # Express route definitions
    scripts/                 # Seed scripts and schema files
    server.js                # Express app entry point

  DAHC BOARD/rentify-admin/  # React 19 Frontend
    src/
      config/api.js          # API route definitions
      context/AuthContext.jsx # JWT auth state management
      layout/                # Header, Sidebar, MainLayout
      pages/                 # Dashboard, Properties, Financials,
                             # Reservations, Messages, Settings,
                             # UserProfile, Login
      components/            # Shared UI components

  audit_report.md            # Full engineering audit log
```

---

## Database Schema

| Table | Records | Description |
|-------|---------|-------------|
| `users` | 105 | 5 admins + 100 property owners |
| `properties` | 100 | Across 40 global cities |
| `reservations` | 150 | Linked to properties and users |
| `transactions` | 315+ | Booking payments, commissions, payouts |
| `messages` | 54+ | Threaded conversations |
| `system_settings` | 1 | Platform commission (12.5%), toggles |

---

## Academic Team

This project was built by the Computer Science and Software Engineering team at Al-Hussein Bin Talal University (AHU):

- **Ammar nasser mohammad al-attar** -- Computer Science
- **Osaid yasser yahia alshiekh yousef** -- Computer Science
- **Yazan ibrahiem jaber al-najjar** -- Software Engineering
- **Ala'a mohammad mahmoud Yousef** -- Computer Information Systems
- **Maya monther abdalllah shama'a** -- Software Engineering
