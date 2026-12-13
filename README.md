# EventHub — Full-Stack Event Ticket Booking System

EventHub is a full-stack Event Ticket Booking System built using **Test-Driven Development (TDD)** with a **Node.js / TypeScript / Express / SQLite** REST API and a **React / TypeScript / Tailwind CSS** single-page application.

---

## Core Features & Business Rules

### Authentication & Role-Based Access
- **Registration & Login** (`POST /api/auth/register`, `POST /api/auth/login`) with bcrypt password hashing and JWT bearer tokens.
- **Role enforcement**: Regular users (`user`) can browse, search, book, and cancel their own tickets; administrators (`admin`) can create, edit, delete events, and add seat capacity.

### Events Management
- **Upcoming Events & Multi-Criteria Search** (`GET /api/events`, `GET /api/events/search`): Filter upcoming events by name, venue, category (`concert`, `conference`, `sports`, `theatre`, `other`), date range (`startDate`, `endDate`), and price range (`minPrice`, `maxPrice`).
- **Unique Event Code**: Case-insensitive uniqueness enforced at both service and SQLite schema levels; duplicate codes are rejected with `409 Conflict`.
- **Admin CRUD** (`POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`): Protected by JWT and admin middleware.

### Ticket Booking & Cancellation
- **Transactional Booking** (`POST /api/events/:id/book`): Validates whole-number ticket counts (`>= 1` and `<= seatsAvailable`), rejects past or already-started events, snapshots `totalPrice = ticketPrice * tickets` at booking time, and decrements `seatsAvailable` atomically in a SQLite transaction.
- **Seat Capacity Management** (`POST /api/events/:id/add-seats`): Admin-only endpoint to add positive whole-number seat capacity.
- **My Bookings & Cancellation** (`GET /api/bookings/me`, `POST /api/bookings/:id/cancel`): Only the booking owner can cancel, only before the event starts, and a booking cannot be cancelled twice. Cancelling restores the booked tickets back to `seatsAvailable`.

---

## Tech Stack

- **Backend**: Node.js 20, TypeScript, Express 4, SQLite (`better-sqlite3` with WAL mode & foreign keys), `jsonwebtoken`, `bcryptjs`
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons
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
│   │   ├── components/   # AuthView, Navbar, SearchBar, EventCard, Modals, MyBookingsView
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
| `GET` | `/api/events` | Protected | List upcoming events chronologically |
| `GET` | `/api/events/search` | Protected | Filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| `POST` | `/api/events` | Admin | Create a new event |
| `PUT` | `/api/events/:id` | Admin | Update an event |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/book` | Protected | Book `{ "tickets": N }` tickets for an event |
| `POST` | `/api/events/:id/add-seats` | Admin | Add `{ "seats": N }` seats to an event |
| `GET` | `/api/bookings/me` | Protected | List logged-in user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Protected (Owner) | Cancel a confirmed booking before event start |

---

## Screenshots

### 1. Sign In & Registration Screen
![Sign In Screen](screenshots/01-login.png)

### 2. Upcoming Events Dashboard & Admin Controls
![Events Dashboard](screenshots/02-dashboard.png)

### 3. My Bookings & Cancellation View
![My Bookings](screenshots/03-my-bookings.png)

---

## Test Report

### Backend Test Suite (`cd backend && npm run test:coverage`)
All **37 tests across 4 test files** pass against real temporary SQLite files on disk:

- `tests/database.test.ts` — **3 passed** (persistent SQLite file creation, table schema, foreign keys, idempotent admin & sample event seeding)
- `tests/auth.test.ts` — **11 passed** (registration, duplicate email rejection, input validation, admin code guard, login, JWT middleware protection)
- `tests/events.test.ts` — **11 passed** (admin-only creation/update/delete, case-insensitive `eventCode` uniqueness, chronological upcoming filtering, search by name/venue/category/price/date)
- `tests/bookings.test.ts` — **12 passed** (transactional ticket booking, whole-number & capacity validation, past-event rejection, immutable booking `totalPrice`, admin-only `add-seats`, owner-only cancellation, double-cancel prevention, post-start cancellation rejection)

**V8 Code Coverage Summary:**
| Scope | % Stmts | % Branch | % Funcs | % Lines |
| :--- | :---: | :---: | :---: | :---: |
| **All files** | **92.08%** | **77.65%** | **100%** | **92.08%** |
| `src/services/` | 94.03% | 77.41% | 100% | 94.03% |
| `src/routes/` | 90.97% | 76.59% | 100% | 90.97% |
| `src/db/` | 97.87% | 90.00% | 100% | 97.87% |

### Frontend Test Suite (`cd frontend && npm test`)
All **4 component integration tests** in `tests/App.test.tsx` pass using Vitest + React Testing Library:
- User registration and transition to Upcoming Events dashboard
- Disabled `Book` buttons for sold-out and past events, plus ticket quantity modal booking flow
- Event search filtering, My Bookings listing, and booking cancellation
- Admin-only UI controls (`Add Event`, `Add Seats`, `Edit`, `Delete`)

### End-to-End Browser Verification
Verified live in a headless Chromium browser against the running Express + SQLite backend (`http://localhost:4000`) and Vite React frontend (`http://localhost:5173`), including admin sign-in, disabled sold-out button verification, live ticket booking (`120` → `118` seats), and My Bookings verification (`$130.00`, `Confirmed`).

---

## My AI Usage

### AI Tools Used
- **Antigravity (Gemini)**: Used as the primary AI coding partner throughout design, test-driven implementation, UI debugging, and verification.

### How AI Was Used
1. **Architecture & Scaffolding**: Designed the layered TypeScript backend (`routes` → `services` → `SQLite` with `AppError` handling) and the React + Tailwind component structure.
2. **TDD Red-Green-Refactor Workflow**:
   - Authored failing Supertest/Vitest integration tests before implementing each backend module (`database`, `auth`, `events`, `bookings`).
   - Implemented the minimum passing services and routes, then refactored duplicated validation (`src/utils/validators.ts`) and seat-adjustment logic (`BookingService.adjustSeats`).
   - Authored React Testing Library specs prior to building the SPA views.
3. **Debugging & UI Polish**: Used an AI browser verification subagent to inspect the live rendered UI, which caught a tablet-width (`770px`) horizontal overflow in the search filter bar and a duplicate `+` label on the `Add Event` button; both were fixed and re-verified.

### Reflection on AI Impact
Using AI inside a strict Red-Green-Refactor loop accelerated boilerplate and test authoring while keeping design boundaries explicit. Writing tests first forced clear API contracts and edge-case thinking (such as floating-point price snapshots, case-insensitive event code collisions, and transaction atomicity) before any endpoint code was generated. Automated live-browser inspection also proved valuable for catching responsive CSS edge cases that unit tests in `jsdom` do not surface.
