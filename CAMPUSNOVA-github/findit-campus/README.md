# FindIt Campus — 3D Smart Campus Issue Reporting Platform

**Dr. D. Y. Patil College of Engineering & Innovation, Pune (Varale Campus)**

FindIt Campus is an interactive 3D digital campus web application where students explore the campus in Three.js, report campus infrastructure/maintenance problems directly by pinning exact 3D locations, and administrators analyze issue hotspots through a 3D heatmap and analytics dashboard.

> **Note on 3D Layout:** The 3D campus layout is a provisional architectural representation modeled for smart-campus spatial issue mapping (with the Main Academic Building modeled after the terracotta-red U-shaped DYPCOE Varale facade).

---

## Core Features

- **Cinematic 3D Gate Intro**: Dark loading screen → GSAP drone approach to the main entrance gate → smooth fly-through into the campus upon clicking **EXPLORE CAMPUS**.
- **Interactive 3D Campus Exploration**:
  - `WASD` / Arrow key movement with AABB wall-sliding collision detection and campus perimeter bounds.
  - Mouse drag look + optional `PointerLockControls` FPS Walk Mode (`Esc` to exit) + scroll wheel zoom.
  - Clickable buildings & zones with live issue counts, **Explore →** GSAP fly-in, and interactive 2D minimap.
- **3D Issue Pinning & Reporting**:
  - Live ground raycast marker placement reticle (`REPORT A PROBLEM`).
  - Auto-detected nearest campus zone, 8 categories, 4 color-coded severities (`Low`, `Medium`, `High`, `Critical`), and photo evidence upload.
- **3D Issue Heatmap**:
  - Toggle between **Normal View** and **Heatmap View**.
  - GLSL radial glow shaders and volumetric density columns scaled by report count and severity, plus a **Most Reported Locations** ranking panel.
- **Admin Analytics Dashboard (`/dashboard`)**:
  - KPI stat cards (Total, Pending, Resolved, Critical, Resolution Rate, Top Hotspot).
  - Recharts visualizations (Category Donut, Daily Trends Area Chart, Location Bar Chart, Severity Breakdown, Status Breakdown).
  - Search, filters, image preview lightbox, inline status updates, resolve, and delete actions.

---

## Tech Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, React Router, Lucide React
- **3D & Animation**: Three.js, React Three Fiber, Drei, GSAP
- **Analytics**: Recharts
- **Backend / Storage**: Supabase (PostgreSQL + Storage + RLS) with automatic `localStorage` fallback for zero-config demos

---

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

### Optional: Connect Supabase

1. Run [`supabase/schema.sql`](./supabase/schema.sql) in your Supabase SQL Editor.
2. Copy `.env.example` to `.env` and set:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```
3. Restart `npm run dev`.

### Production Build

```bash
npm run build
```
