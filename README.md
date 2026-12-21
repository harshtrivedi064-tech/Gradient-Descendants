# GRADIENT DESCENDANTS — Official Team Platform

> *"We Don't Follow the Future. We Engineer It."*

Co-Founded by **Harsh Trivedi** and **Ayush Saxena**.

A complete, production-ready full-stack web platform and Operations Control Center for **Gradient Descendants** — covering Software Engineering, Artificial Intelligence, Cybersecurity, Research, Hackathons, Recruitment, and Content Management.

---

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS
- **3D & Animations**: Three.js (interactive 3D hero & lab canvases), GSAP ScrollTrigger, Framer Motion, custom cursor & scroll progress indicator
- **Backend**: Next.js Route Handlers with Zod validation, HTTP-only JWT authentication (`jose`), `bcryptjs` password hashing
- **Database**: PostgreSQL + Prisma ORM (17 normalized models across Users, Founders, Team Members, Operations, Hackathons, Projects, Achievements, Applications, Blog Posts, Announcements, Gallery, Contact Messages, Newsletter, Site Settings)
- **Media Storage**: Cloudinary (when configured via env vars) with automatic local `/public/uploads` fallback

---

## Implemented Pages

- `/` — Cinematic 3D Hero, live database telemetry counters, Operations monitor & countdown, flagship projects, announcements, hackathon strip
- `/about` — Organization mission, culture, innovation timeline, interactive campus/global presence map
- `/founders` — Co-Founder profiles (Harsh Trivedi & Ayush Saxena) with editable placeholders & photo upload
- `/team` — Filterable team directory by department & role + Digital Team Identity Cards
- `/operations` — Operations Control Center across 6 categories + status monitor
- `/operations/upcoming` & `/operations/past` & `/operations/[slug]` — Countdown launch queue, archive, and mission dossiers
- `/hackathons` — Timeline & archive (HackIndia, Hack Sky, Inceptrix 3.0, 13th Protocola, Innovate and Elevate AKTU, HackIndia CyberTech Hackathon, Axis HackSprint)
- `/projects` & `/projects/[slug]` — Showcase (SehatSetu, Campus Connect, IOT Security) with problem/solution, stack, features & links
- `/innovation-lab` — Interactive 3D R&D track switcher & active research operations
- `/achievements` — Verified achievement wall (no fabricated claims)
- `/join` — Recruitment portal with PDF resume upload & validation
- `/contact` — Contact communications portal persisted to PostgreSQL
- `/blog` & `/blog/[slug]` — Announcements & engineering articles
- `/admin/login` & `/admin` — Role-protected CRUD Command Console for all modules

---

## Local Setup

### 1. Install Dependencies
```bash
npm install --legacy-peer-deps
```

### 2. Configure Environment
Copy `.env.example` to `.env` and update `DATABASE_URL`, `AUTH_SECRET`, and initial admin credentials.

### 3. Database Setup
If you have a PostgreSQL instance running (or want to use the bundled local PGlite PostgreSQL wire server):

**Option A — External / Managed PostgreSQL (Neon, Supabase, Vercel Postgres, local Postgres):**
```bash
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
```

**Option B — Bundled Local PGlite PostgreSQL Server (zero external DB install):**
In terminal 1:
```bash
npm run db:local-pg
```
In terminal 2:
```bash
npx prisma generate
npx prisma db push
npm run db:seed
```

### 4. Start Development Server
```bash
npm run dev
```
Open `http://localhost:3000`.

### Default Seeded Admin Credentials
- **Email**: `admin@gradientdescendants.org` (or `ADMIN_EMAIL` from `.env`)
- **Password**: `ChangeMe!GD2026` (or `ADMIN_PASSWORD` from `.env`)
- **Login URL**: `http://localhost:3000/admin/login`

---

## Vercel & Production Deployment

1. Provision a managed PostgreSQL database (Neon, Supabase, Prisma Postgres, or Vercel Postgres).
2. Configure environment variables in Vercel:
   - `DATABASE_URL`
   - `AUTH_SECRET` (32+ random characters)
   - `NEXT_PUBLIC_SITE_URL`
   - Optional: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
3. Run migrations and seed against production DB:
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```
4. Deploy with `npm run build` (`prisma generate && next build`).
