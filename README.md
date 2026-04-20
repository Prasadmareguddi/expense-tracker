# Expense Tracker

A minimal full-stack expense tracking application built with **Node.js + Express (TypeScript)** backend and **Angular 18** frontend.

---

## Project Structure

```
expense-tracker/
├── backend/          # Express REST API
│   ├── src/
│   │   ├── index.ts              # Server entry point
│   │   ├── app.ts                # Express app (routes, middleware)
│   │   ├── models/
│   │   │   └── expense.model.ts  # Zod schemas + TypeScript types
│   │   ├── services/
│   │   │   └── expense.service.ts # Business logic
│   │   ├── routes/
│   │   │   └── expenses.routes.ts # Route handlers
│   │   ├── db/
│   │   │   └── store.ts          # JSON file persistence
│   │   └── middleware/
│   │       └── errorHandler.ts   # Global error handler
│   ├── data/                     # Auto-created; stores expenses.json
│   └── tsconfig.json
│
└── frontend/         # Angular 18 SPA
    └── src/
        ├── environments/         # Dev + prod API URL config
        └── app/
            ├── models/           # Shared types
            ├── services/         # HTTP service
            └── components/
                ├── expense-form/ # Add expense form
                └── expense-list/ # Filterable, sortable list + total
```

---

## Quick Start

### Backend

```bash
cd backend
npm install
npm run dev          # Runs on http://localhost:3000
```

### Frontend

```bash
cd frontend
npm install
ng serve             # Runs on http://localhost:4200
```

---

## API

| Method | Endpoint     | Description                                      |
|--------|-------------|--------------------------------------------------|
| POST   | /expenses   | Create a new expense (idempotent with key)       |
| GET    | /expenses   | List expenses (filter: `category`, sort: `date_desc`) |
| GET    | /health     | Health check                                     |

### POST /expenses — Request body

```json
{
  "amount": 250.50,
  "category": "Food & Dining",
  "description": "Lunch at office",
  "date": "2024-04-20",
  "idempotencyKey": "uuid-v4-from-client"
}
```

### GET /expenses — Query params

```
GET /expenses?category=Transport&sort=date_desc
```

---

## Key Design Decisions

### Money handling
Amount is accepted as a decimal number (e.g. `250.50`), immediately converted to **integer paise** (`25050`) for storage to avoid all floating-point arithmetic errors. It is returned as a formatted decimal string (`"250.50"`) in responses. This means totals computed on the frontend via string→float→sum are safe for display; a real production system doing ledger math would sum paise integers server-side.

### Idempotency (duplicate-request safety)
The frontend generates a **UUID v4 `idempotencyKey`** per form submission before sending the request. The backend records this key alongside the expense. If the same key arrives again (network retry, double-click, page reload mid-request), the API returns the original record with HTTP 200 instead of creating a duplicate. This directly satisfies the "unreliable networks / retries" requirement.

### Persistence: JSON file store
Chosen over SQLite (native build issues in constrained environments) and in-memory (data lost on restart). A JSON file is simple, zero-dependency, and sufficient for the scale of this assignment. The store module is a clean interface (`getAllExpenses`, `insertExpense`, `findByIdempotencyKey`) so it can be swapped for a real DB (PostgreSQL via Prisma, SQLite via better-sqlite3) without touching the service or route layers.

### Angular standalone components (no NgModules)
Uses Angular 18 standalone component API throughout — leaner, no module boilerplate, better tree-shaking.

### Validation
- Backend: **Zod** schemas validate and parse all input. Invalid requests return HTTP 422 with field-level error details.
- Frontend: **Angular Reactive Forms** with synchronous validators mirror backend rules (positive amount, max 2 decimals, required fields, date required).

### UI state
The form is disabled while a request is in-flight (prevents double-submit). The list shows loading/error/empty states with a retry button on failure.

---

## Trade-offs (due to timebox)

- **No authentication** — all data is shared. A real app would scope data per user.
- **No pagination** — the GET endpoint returns all matching records. For large datasets, cursor-based pagination would be needed.
- **File store is not concurrent-safe** — simultaneous writes could corrupt data. A real DB with transactions would handle this.
- **No delete/edit** — out of scope per the assignment.

## Intentionally not done

- No CSS framework (Tailwind, Material) — styles are hand-written SCSS, keeping bundle small and avoiding dependency overhead for a small UI.
- No state management library (NgRx) — component-level state is sufficient for this feature set.
- No Docker setup — out of scope for the timebox.
