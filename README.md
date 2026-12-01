# Agrove Frontend

React 19 + Vite + React Router 7 + Axios web client for the Agrove Digital Farm Management & Advisory Portal.

## Quick Start

```bash
cd frontend
npm install
npm run dev
```
Runs at `http://localhost:5173` (proxying `/api` to `127.0.0.1:5000`).

## Scripts
- `npm run dev` — Start Vite dev server
- `npm run build` — Build production bundle into `dist/`
- `npm run lint` — Run ESLint across `src/`
- `npm run preview` — Preview production build

## Environment
Copy `.env.example` to `.env` if you need to override the backend API URL (defaults in dev to `/api/v1` via Vite proxy, or `http://localhost:5000/api/v1` in production builds if unset).

## Role-Aware Routing & Features
- **Session & RBAC (`services/auth.js`, `App.jsx`):** Refreshes the authoritative user role via `GET /auth/me` on app load, redirects unauthorised navigation and 403 API errors to the user's home route (`/dashboard` for farmers, `/admin/advisories` for advisors/admins), and renders role-specific sidebar links.
- **Farmer Views:** Dashboard (Field Overview, Crop Area Donut, independent `WeatherCard`, server-computed `YieldSummary` with `SeasonFilter`), Fields + CSV export, Activities + CSV export + harvest unit selector, Seasonal Timeline (field, multi-type chips, `SeasonFilter`, sort order, monthly sticky headings, load more), Contextual Advisory Hub, and Profile with Farm Location capture.
- **Advisor & Admin Views:** Advisory Hub (published library with filters), Admin Advisory list (`AdminAdvisories.jsx`) and Editor with live card preview (`AdminAdvisoryForm.jsx`), and Admin User Role Management (`AdminUsers.jsx`).
- **Weather Attribution:** Local forecasts are powered by [Open-Meteo](https://open-meteo.com/) via the backend proxy (free tier for non-commercial use; no API key required).
