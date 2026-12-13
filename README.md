# EventHub — Full-Stack Event Ticket Booking System

EventHub is a full-stack Event Ticket Booking System built using **Test-Driven Development (TDD)** with a **Node.js / TypeScript / Express / SQLite** REST API and a **React / TypeScript / Tailwind CSS** single-page application styled in a **Pista Green & Blush Pink** aesthetic.

### Live Deployment
- **Frontend (Vercel)**: https://frontend-six-gamma-54.vercel.app
- **Backend API (Render)**: https://event-ticket-booking-system-lt97.onrender.com *(health check: `/api/health`; first request after idle may take ~30–50s on Render free tier)*

---

## Core Features & Business Rules

### Authentication & Role-Based Access
- **Registration & Login** (`POST /api/auth/register`, `POST /api/auth/login`) with bcrypt password hashing and JWT bearer tokens.
- **Role enforcement**: Regular users (`user`) can browse, search, sort, book, view printable E-Ticket Passes, and cancel their own tickets; administrators (`admin`) gain live analytics (`GET /api/events/stats`) and can create, edit, delete events (with confirmation guard), and add seat capacity.

### Events Discovery, Filtering, Sorting & Analytics
- **Upcoming Events & Multi-Criteria Search** (`GET /api/events`, `GET /api/events/search`): Filter upcoming events by name, venue, category (`concert`, `conference`, `sports`, `theatre`, `other`), date range (`startDate`, `endDate`), and price range (`minPrice`, `maxPrice`).
- **Quick Category Chips & Server-Side Sorting**: One-click category chips (`All`, `Concert`, `Conference`, `Sports`, `Theatre`, `Other`) and `sortBy` options (`date`, `price_asc`, `price_desc`, `seats_desc`).
- **Real-Time Availability & Urgency Indicators**: Countdown pills (`In Xd` / `Tomorrow`), `Almost Full` indicator for events with `<= 10` seats remaining, and disabled `Book` buttons for sold-out or past events.
- **Unique Event Code**: Case-insensitive uniqueness enforced at both service and SQLite schema levels; duplicate codes are rejected with `409 Conflict`.
- **Admin Analytics & CRUD** (`GET /api/events/stats`, `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`): Live revenue, confirmed tickets sold, upcoming event count, and total seat capacity metrics.

### Ticket Booking, E-Ticket Pass & Cancellation
- **Transactional Booking** (`POST /api/events/:id/book`): Validates whole-number ticket counts (`>= 1` and `<= seatsAvailable`), rejects past or already-started events, snapshots `totalPrice = ticketPrice * tickets` at booking time, and decrements `seatsAvailable` atomically in a SQLite transaction.
- **Seat Capacity Management** (`POST /api/events/:id/add-seats`): Admin-only endpoint to add positive whole-number seat capacity.
- **My Bookings, Digital Pass & Cancellation** (`GET /api/bookings/me`, `POST /api/bookings/:id/cancel`): Displays spending summary, status filter tabs (`All`, `Confirmed`, `Cancelled`), printable **E-Ticket Pass** modal with booking reference (`#BK-...`), and cancellation before event start (restoring tickets to `seatsAvailable` and preventing double cancellation).

---

## Tech Stack

- **Backend**: Node.js 20, TypeScript, Express 4, SQLite (`better-sqlite3` with WAL mode & foreign keys), `jsonwebtoken`, `bcryptjs`
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS (custom `pista` and `blush` theme palette), Lucide Icons
- **Testing**: Vitest, Supertest, React Testing Library, `@vitest/coverage-v8`

---

## Project Structure

```text
event-ticket-booking/
├── backend/
│   ├── src/
│   │   ├── db/           # SQLite initialization & sample event seeder
│   │   ├── errors/       # Typed AppError class
│   │   ├── middleware/   # JWT authentication, admin guard, error handler
│   │   ├── routes/       # Auth, Events, and Bookings Express routers
│   │   ├── services/     # AuthService, EventService, BookingService
│   │   ├── types/        # Domain & request TypeScript interfaces
│   │   ├── utils/        # Shared input validation utilities
│   │   ├── app.ts        # Express app factory
│   │   └── server.ts     # HTTP server entrypoint
│   └── tests/            # Vitest + Supertest integration & DB tests
├── frontend/
│   ├── src/
│   │   ├── api/          # Typed REST API client
│   │   ├── components/   # AuthView, Navbar, AdminStatsStrip, SearchBar, EventCard, Modals, MyBookingsView, TicketPassModal
│   │   └── App.tsx       # Root SPA component
│   └── tests/            # Vitest + React Testing Library component tests
├── prompts/              # Unedited AI chat history transcript (.jsonl)
├── screenshots/          # Application screenshots
└── README.md
```

---

## Setup & Running Locally

### Prerequisites
- Node.js v18+ (tested on v20.19.2)
- npm 10+

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Optional `.env` configuration:
```env
PORT=4000
JWT_SECRET=change-me-to-a-strong-secret-in-production
DB_PATH=./data/event-booking.db
ADMIN_REGISTRATION_CODE=ADMIN2026
```

Start the backend API server:
```bash
npm run dev
```
The API listens on `http://localhost:4000`, initializes the SQLite database file (`./data/event-booking.db`), seeds sample upcoming events if the table is empty, and seeds a default admin account:
- **Demo Admin Email**: `admin@eventhub.com`
- **Demo Admin Password**: `Admin@1234`

To build and run the compiled JavaScript output:
```bash
npm run build
npm start
```

### 2. Frontend Setup

In a separate terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests directly to `http://localhost:4000`.

---

## REST API Reference

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user (or admin with `adminCode`) |
| `POST` | `/api/auth/login` | Public | Log in and receive JWT token |
| `GET` | `/api/events` | Protected | List upcoming events (supports `sortBy=date\|price_asc\|price_desc\|seats_desc`) |
| `GET` | `/api/events/search` | Protected | Filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`, and `sortBy` |
| `GET` | `/api/events/stats` | Admin | Aggregate total events, upcoming events, available seats, confirmed tickets, and revenue |
| `POST` | `/api/events` | Admin | Create a new event |
| `PUT` | `/api/events/:id` | Admin | Update an event |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/book` | Protected | Book `{ "tickets": N }` tickets for an event |
| `POST` | `/api/events/:id/add-seats` | Admin | Add `{ "seats": N }` seats to an event |
| `GET` | `/api/bookings/me` | Protected | List logged-in user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Protected (Owner) | Cancel a confirmed booking before event start |

---

## Screenshots

### 1. Sign In & Registration Screen (Pista Green & Blush Pink)
![Sign In Screen](screenshots/01-login.png)

### 2. Upcoming Events Dashboard, Analytics & Quick Filters
![Events Dashboard](screenshots/02-dashboard.png)

### 3. My Bookings & Spending Summary
![My Bookings](screenshots/03-my-bookings.png)

### 4. Printable E-Ticket Pass Modal
![E-Ticket Pass](screenshots/04-ticket-pass.png)

---

## Test Report

### Backend Test Suite (`cd backend && npm run test:coverage`)
All **41 tests across 5 test files** pass against real temporary SQLite files on disk:

- `tests/database.test.ts` — **3 passed** (persistent SQLite file creation, table schema, foreign keys, idempotent admin & sample event seeding)
- `tests/auth.test.ts` — **11 passed** (registration, duplicate email rejection, input validation, admin code guard, login, JWT middleware protection)
- `tests/events.test.ts` — **13 passed** (admin-only creation/update/delete, case-insensitive `eventCode` uniqueness, chronological upcoming filtering, search by name/venue/category/price/date, `sortBy` ordering & validation)
- `tests/stats.test.ts` — **2 passed** (admin-only `GET /api/events/stats` authorization and accurate aggregation excluding cancelled bookings)
- `tests/bookings.test.ts` — **12 passed** (transactional ticket booking, whole-number & capacity validation, past-event rejection, immutable booking `totalPrice`, admin-only `add-seats`, owner-only cancellation, double-cancel prevention, post-start cancellation rejection)

**V8 Code Coverage Summary:**
| Scope | % Stmts | % Branch | % Funcs | % Lines |
| :--- | :---: | :---: | :---: | :---: |
| **All files** | **92.60%** | **79.31%** | **100%** | **92.60%** |
| `src/services/` | 94.63% | 79.41% | 100% | 94.63% |
| `src/routes/` | 91.60% | 79.24% | 100% | 91.60% |
| `src/db/` | 97.87% | 90.00% | 100% | 97.87% |

### Frontend Test Suite (`cd frontend && npm test`)
All **6 component integration tests** in `tests/App.test.tsx` pass using Vitest + React Testing Library:
- User registration and transition to Upcoming Events dashboard
- Disabled `Book` buttons for sold-out and past events, plus ticket quantity modal booking flow
- Event search filtering, My Bookings listing, and booking cancellation
- Admin-only UI controls (`Add Event`, `Add Seats`, `Edit`, `Delete` confirmation modal, and Analytics Strip)
- Quick category filter chips, server-backed `sortBy` dropdown, and E-Ticket Pass modal
- Editorial Hero banner, safe URL query-string filter parsing (`parseSearch`), loading skeleton, and retryable error state

### End-to-End Browser Verification
Verified live in a headless Chromium browser against the running Express + SQLite backend (`http://localhost:4000`) and Vite React frontend (`http://localhost:5173`), confirming 0 console errors and 0 failed network requests across Sign In, Admin Analytics Dashboard, My Bookings, and the E-Ticket Pass modal.

---

## My AI Usage

### AI Tools Used
- **Antigravity (Gemini)**: Used as the primary AI coding partner throughout design, test-driven implementation, visual theming, debugging, and live verification.

### How AI Was Used
1. **Architecture & Scaffolding**: Designed the layered TypeScript backend (`routes` → `services` → `SQLite` with `AppError` handling) and the modular React + Tailwind component architecture.
2. **TDD Red-Green-Refactor Workflow**:
   - Authored failing Supertest/Vitest integration tests before implementing each backend capability (`database`, `auth`, `events`, `sorting/stats`, `bookings`).
   - Implemented minimal passing services and routes, then refactored duplicated validation (`src/utils/validators.ts`) and seat-adjustment logic (`BookingService.adjustSeats`).
   - Authored React Testing Library specs prior to adding the SPA views, Pista Green & Blush Pink theme tokens, quick category chips, sorting selector, delete confirmation modal, and printable E-Ticket Pass.
3. **Visual Polish & Live Browser Verification**: Used an AI browser verification subagent to inspect the rendered UI across desktop and tablet viewports, catching a tablet-width horizontal overflow in the search bar and verifying the final Pista Green & Blush Pink design with zero console or network errors.

### Reflection on AI Impact
Using AI inside a strict Red-Green-Refactor loop accelerated boilerplate, test authoring, and visual iteration while keeping design boundaries explicit. Writing tests first forced clear API contracts and edge-case thinking (such as floating-point price snapshots, case-insensitive event code collisions, cancelled-booking exclusion in revenue stats, and transaction atomicity) before any endpoint code was generated. Automated live-browser inspection also proved valuable for verifying color contrast, responsive layouts, and interactive flows end-to-end.
