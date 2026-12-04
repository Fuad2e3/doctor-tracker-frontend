# Doctor Tracker — Frontend Web Application

## Description

Doctor Tracker is a secure, responsive Next.js clinical administrative portal that enables authenticated administrators to monitor real-time hospital analytics, manage doctor rosters with slide-over patient drawers, and search, filter, and paginate patient records with zero UI flicker.

---

## Setup Guide

### Prerequisites
- **Node.js** `v20+` (verified on `v24.19.0`)
- **npm** `v10+`
- Running **Doctor Tracker Backend API** (default `http://localhost:5000/api/v1`)

### 1. Local Installation

```bash
git clone <your-frontend-repo-url>
cd doctor-tracker-frontend
npm install
```

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Configure [`.env.example`](.env.example):
- `NEXT_PUBLIC_API_URL` — Backend REST API base URL (e.g. `http://localhost:5000/api/v1` locally, or `https://api.yourdomain.com/api/v1` in production)

### 2. Run Locally

```bash
# Development mode
npm run dev

# Production build & start
npm run build
npm run start
```

Open `http://localhost:3000` and sign in with the admin account configured in your backend `.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`), or click **Register** on `/login` to create a new administrator account.

### 3. VPS Deployment (PM2 + Nginx/Caddy)

```bash
npm ci
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api/v1 npm run build
pm2 start ecosystem.config.cjs
pm2 save
```

---

## System Architecture

```mermaid
flowchart LR
    Browser["Admin Browser (Desktop & Mobile)"] --> MW["Next.js Middleware (dt_token Route Protection)"]
    MW --> App["Next.js App Router Pages (/dashboard, /doctors, /patients)"]
    App --> TQ["TanStack Query Cache + Debounced Search (300ms)"]
    TQ -- "HTTPS REST + Bearer JWT" --> API["Express Backend (/api/v1)"]
```

- **Auth Protection:** `src/middleware.ts` enforces edge/server redirects for `/`, `/dashboard`, `/doctors`, and `/patients` when `dt_token` is absent, backed by `/auth/me` verification in `AppProviders`.
- **Performance:** `useDebounce(300ms)` prevents search request storms, `keepPreviousData` keeps tables stable during pagination, and `React.memo` prevents unnecessary row and chart re-renders.

---

## Technical Decisions

### 1. TanStack Query over Redux / Context API for Server State
Because Doctor Tracker is heavily driven by server-paginated, filtered, and aggregated clinical datasets, storing server responses in Redux or React Context would require manual cache invalidation, boilerplate loading/error flags, and stale-data reconciliation across `/dashboard`, `/doctors`, and `/patients`. Using **TanStack Query** provides declarative query keys (`['doctors', page, filters]`), `placeholderData: keepPreviousData` for flicker-free pagination, automatic background revalidation after mutations (`invalidateQueries`), and clean separation between client UI state (drawers/modals) and server cache.

### 2. Dual-Layer Auth Guard + Slide-Over Drawer for Doctor-Patient Workflows
Route protection combines Next.js `middleware.ts` (checking `dt_token` before rendering protected routes) with client-side `/auth/me` verification and automatic `401` logout handling in `apiFetch`. For the Doctor → Patient relationship, instead of forcing full-page navigation back and forth, clicking any doctor's patient pill opens a **Slide-Over Drawer** (`DoctorPatientsDrawer`) that preserves the filtered Doctors table context while allowing instant patient search, creation, editing, and removal.

---

## Visual Evidence

### Desktop Views (`1440×900`)
- **Dashboard Analytics:** ![Dashboard Desktop](docs/screenshots/dashboard-desktop.png)
- **Doctors Management & Assigned Patients Drawer:** ![Doctors Drawer Desktop](docs/screenshots/doctors-drawer-desktop.png)
- **Dedicated Patients Management (Dark Mode):** ![Patients Desktop Dark](docs/screenshots/patients-desktop-dark.png)

### Mobile Views (`390×844`)
- **Mobile Dashboard & Doctors Cards:**
  ![Dashboard Mobile](docs/screenshots/dashboard-mobile.png)
  ![Doctors Mobile](docs/screenshots/doctors-mobile.png)
