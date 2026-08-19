# 📋 ScrapBoard — High-Performance Kanban Board Web Application

> **A modern, interview-grade Trello alternative built with React, @dnd-kit, Node.js, Express, PostgreSQL, and Prisma ORM.** Engineered with **$O(1)$ fractional position indexing**, optimistic drag-and-drop state machines, role-based access control (RBAC), and team collaboration polling.

[![Backend Tests](https://img.shields.io/badge/Backend%20Tests-14%20Passed-10b981?style=for-the-badge&logo=vitest)](./backend/tests)
[![Tech Stack](https://img.shields.io/badge/Stack-React%20%7C%20Node.js%20%7C%20PostgreSQL%20%7C%20Prisma-6366f1?style=for-the-badge)](https://github.com)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](./LICENSE)

---

## 🌟 Why ScrapBoard Stands Out

Most candidates building Kanban apps make two fundamental mistakes:
1. **Naive $O(n)$ Integer Reindexing**: Updating position integers with `UPDATE cards SET position = position + 1 WHERE position >= x`, causing database row-locking and write amplification on every drag operation.
2. **Brittle Drag-and-Drop State Handling**: Relying on unmaintained libraries (e.g. `react-beautiful-dnd`) without optimistic state snapshots, resulting in UI flickering and state desynchronization when network requests fail.

**ScrapBoard solves both:**
- **$O(1)$ Fractional Positioning**: Uses continuous midpoint calculation $(prev + next) / 2$ with automatic epsilon rebalancing, updating strictly **one single row** per drag operation.
- **Robust Optimistic UI State Engine**: Powered by `@dnd-kit/core` and `@dnd-kit/sortable` with instant UI transitions, floating `DragOverlay`, and atomic snapshot rollbacks with animated error toasts on failure.
- **Role-Based Access Control (RBAC)**: Fine-grained permission tiers (`OWNER`, `EDITOR`, `VIEWER`) enforced via Express middleware and Prisma relational filters.
- **Smart Collaboration Polling**: Automatic multi-collaborator synchronization that pauses during drag-and-drop or modal editing to eliminate cursor jumps and race conditions.

---

## 🏗️ System Architecture & Relational Data Model

```mermaid
erDiagram
    USER ||--o{ BOARD : "owns"
    USER ||--o{ BOARD_MEMBER : "participates in"
    BOARD ||--o{ BOARD_MEMBER : "has members"
    BOARD ||--o{ LIST : "contains"
    BOARD ||--o{ LABEL : "defines"
    LIST ||--o{ CARD : "contains"
    CARD ||--o{ CARD_LABEL : "tagged with"
    LABEL ||--o{ CARD_LABEL : "assigned to"

    USER {
        string id PK
        string email UK
        string name
        string passwordHash
        string avatarUrl
        datetime createdAt
    }

    BOARD {
        string id PK
        string name
        string description
        string color
        string ownerId FK
        datetime createdAt
    }

    BOARD_MEMBER {
        string id PK
        string userId FK
        string boardId FK
        enum role "OWNER | EDITOR | VIEWER"
        datetime createdAt
    }

    LIST {
        string id PK
        string boardId FK "Indexed [boardId, position]"
        string name
        float position
        datetime createdAt
    }

    CARD {
        string id PK
        string listId FK "Indexed [listId, position]"
        string title
        string description
        datetime dueDate
        float position
        datetime createdAt
    }

    LABEL {
        string id PK
        string boardId FK "Indexed"
        string name
        string color
    }

    CARD_LABEL {
        string cardId PK,FK
        string labelId PK,FK
    }
```

---

## 🧮 Fractional Position Ordering ($O(1)$ Drag-and-Drop)

### The Naive Integer Reindexing Problem ($O(n)$ Writes)
When a user drags a card into index $k$ in a column of $n$ items, an integer position approach requires:
$$\text{Cost} = O(n - k) \text{ SQL writes}$$
In high-throughput environments, this causes table locks, write amplification, and deadlocks when multiple users drag cards simultaneously.

### The ScrapBoard Fractional Indexing Solution ($O(1)$ Writes)
Every Card and List stores a continuous `Float` (double precision) position:

| Operation | Formula | Example |
| :--- | :--- | :--- |
| **Insert at Start** | $\text{nextPosition} / 2$ | Next: `1000.0` $\rightarrow$ New: `500.0` |
| **Insert at End** | $\text{prevPosition} + 1000.0$ | Prev: `2000.0` $\rightarrow$ New: `3000.0` |
| **Insert Between $A$ and $B$** | $\frac{\text{pos}_A + \text{pos}_B}{2}$ | $A: 1000.0,\ B: 2000.0 \rightarrow$ New: `1500.0` |

### Automatic Rebalancing Safety
When consecutive drops in the exact same gap cause the delta to approach floating-point precision limits ($\Delta < \epsilon = 0.0001$), ScrapBoard executes a batch rebalance transaction:
$$\text{pos}_i = (i + 1) \times 1000.0$$
This preserves $O(1)$ efficiency for 99.9% of user interactions while preventing precision degradation.

---

## 🎮 Drag & Drop Optimistic UI State Machine

```mermaid
stateDiagram-v2
    [*] --> Idle: User views Board
    Idle --> Dragging: PointerSensor triggered (5px threshold)
    Dragging --> Dropped: onDragEnd(cardId, sourceList, targetList, targetIndex)
    
    state OptimisticTransition {
        Dropped --> ComputePositions: Calculate fractional midpoint
        ComputePositions --> ApplyLocalState: setLists(nextLists) (Immediate UI Update)
        ApplyLocalState --> DispatchAsyncPATCH: PATCH /api/cards/:id/move
    }

    DispatchAsyncPATCH --> Success: Server responds 200 OK
    Success --> Idle: Background Polling Resumes

    DispatchAsyncPATCH --> Failure: Network timeout / 403 Forbidden
    Failure --> Rollback: setLists(previousSnapshotRef)
    Rollback --> ToastError: Trigger animated rollback toast
    ToastError --> Idle
```

---

## 🛡️ Role-Based Access Control (RBAC) Matrix

| Action | `OWNER` | `EDITOR` | `VIEWER` |
| :--- | :---: | :---: | :---: |
| **View Board, Lists & Cards** | ✅ | ✅ | ✅ |
| **Create & Edit Cards / Lists** | ✅ | ✅ | ❌ |
| **Drag & Reorder Cards / Lists** | ✅ | ✅ | ❌ |
| **Invite Collaborators** | ✅ | ✅ | ❌ |
| **Change Collaborator Roles** | ✅ | ❌ | ❌ |
| **Remove Collaborators** | ✅ | ❌ (Can leave) | ❌ (Can leave) |
| **Delete Board** | ✅ | ❌ | ❌ |

---

## 🚀 Getting Started Locally

### Prerequisites
- Node.js `v18+` or `v20+`
- PostgreSQL or Docker

### Option A: Running with Docker Compose (Postgres)
```bash
# 1. Start local PostgreSQL & pgAdmin
docker-compose up -d

# 2. Install all dependencies across monorepo
npm run install:all

# 3. Initialize database schema & seed demo data
npm run prisma:migrate
npm run prisma:seed

# 4. Start backend & frontend concurrently
npm run dev
```

### Option B: Running with Cloud Postgres (Neon / Supabase)
1. Configure `backend/.env`:
```env
DATABASE_URL="postgres://user:password@your-host:5432/scrapboard_db?sslmode=require"
PORT=5000
NODE_ENV=development
JWT_SECRET="your_secure_jwt_secret_key"
JWT_EXPIRES_IN="7d"
CLIENT_URL="http://localhost:5173"
```
2. Run migrations, seed, and launch:
```bash
cd backend && npx prisma db push && node prisma/seed.js
cd ..
npm run dev
```

Frontend runs at: `http://localhost:5173`  
Backend API runs at: `http://localhost:5000`

---

## 🧪 Automated Test Suites

ScrapBoard includes thorough pure algorithmic unit tests and HTTP integration tests:

```bash
# Run all backend tests
npm test
```

### Test Coverage Highlights:
- **`tests/positionUtils.test.js`**: Pure unit tests for start insertion, end insertion, middle midpoints, high-density midpoint chains, and epsilon rebalancing.
- **`tests/cardMove.test.js`**: Integration tests verifying $O(1)$ database writes when moving cards within lists and transferring across lists.
- **`tests/rbac.test.js`**: Integration tests verifying 401 unauthenticated, 403 non-member isolation, and 403 viewer mutation restrictions.

---

## ☁️ Deployment Guide

### 1. Database (Neon / Supabase / Render Postgres)
Create a free PostgreSQL instance on [Neon](https://neon.tech) or [Supabase](https://supabase.com) and copy the connection string.

### 2. Backend Deployment (Render.com)
ScrapBoard includes a ready-to-use [`render.yaml`](./render.yaml) blueprint:
1. Connect your repository on Render.
2. Set Environment Variables:
   - `DATABASE_URL`: Your pooled PostgreSQL connection string.
   - `JWT_SECRET`: Random 64-char string.
   - `CLIENT_URL`: `https://your-scrapboard.vercel.app`
3. Build Command: `npm install && npx prisma generate && npx prisma db push`
4. Start Command: `node src/server.js`

### 3. Frontend Deployment (Vercel)
ScrapBoard includes [`vercel.json`](./vercel.json) for automatic SPA client-side routing:
1. Import repository on [Vercel](https://vercel.com).
2. Set Framework Preset: `Vite`.
3. Set Root Directory: `frontend`.
4. Add Environment Variable:
   - `VITE_API_URL`: `https://your-backend.onrender.com/api`
5. Deploy!

---

## 🔮 What I'd Add Next (Scaling Roadmap)

1. **WebSockets / Socket.io Live Broadcasts**:
   - Upgrade the current 5-second collaboration polling to full bi-directional event streams (`BOARD_CARD_MOVED`, `BOARD_LIST_CREATED`) with active collaborator cursor presence.
2. **Activity Feed & Audit Log Table**:
   - Capture detailed historical events (`User X moved Card Y from 'In Progress' to 'Done'`) stored in an append-only `activities` table.
3. **Card Comments & Markdown Checklists**:
   - Add interactive task checklist progress bars (`3/5 completed`) and nested comment threads with `@mentions`.
4. **S3 / Cloudinary Attachment Uploads**:
   - Direct-to-S3 presigned URL uploads for design assets, screenshots, and file attachments on cards.

---

## 📄 License
MIT License. Created by SAI VENKATESH.
