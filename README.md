# QUBIX — Full-Stack Portfolio & Admin Dashboard

A cleanly separated full-stack **Software Development & UI/UX Design Portfolio** with a **Next.js** frontend (`frontend/`) and a **Node.js / Express.js / MongoDB Atlas** backend (`backend/`).

## Folder Structure

```text
Qubix/
├── frontend/                 # Next.js App Router app (deploy to Vercel)
│   ├── public/
│   │   ├── fonts/            # Self-hosted Inter Display, Inter & Martian Mono
│   │   ├── images/           # Original local images (not referenced by code)
│   │   ├── favicon.svg       # Adaptive SVG favicon
│   │   ├── favicon-16x16.png
│   │   ├── favicon-32x32.png
│   │   ├── apple-touch-icon.png
│   │   ├── icon-192.png
│   │   ├── icon-512.png
│   │   └── site.webmanifest
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.jsx      # Homepage (dynamic projects & contact form)
│   │   │   ├── projects/     # Dynamic archive & /projects/[slug] case study
│   │   │   ├── about/        # About QUBIX page
│   │   │   └── admin/        # Protected Admin Dashboard
│   │   │       ├── page.jsx  # Redirects to /admin/dashboard
│   │   │       ├── login/
│   │   │       ├── dashboard/
│   │   │       ├── projects/
│   │   │       ├── projects/new/
│   │   │       ├── projects/edit/[id]/
│   │   │       └── inquiries/
│   │   ├── components/
│   │   ├── data/qubix.js     # Brand, navigation, services & About copy
│   │   └── lib/api.js        # Centralized REST API client
│   ├── .env.example
│   ├── .gitignore
│   ├── jsconfig.json
│   ├── next.config.mjs
│   ├── vercel.json
│   └── package.json
│
├── backend/                  # Standalone Express + MongoDB Atlas REST API
│   ├── src/
│   │   ├── config/db.js      # MongoDB Atlas connection + SRV fallback
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/seedAdmin.js
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── uploads/              # Local dev uploads (gitignored)
│   ├── .env.example
│   ├── .gitignore
│   ├── README.md
│   └── package.json
│
├── .gitignore
└── README.md
```

## Local Development

### 1. Backend (`backend/`)

```bash
cd backend
cp .env.example .env
# Fill in MONGODB_URI, JWT_SECRET, FRONTEND_URL, PUBLIC_API_URL, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run seed:admin   # Creates initial admin account in MongoDB Atlas
npm run dev          # http://localhost:5000 (health: /api/health)
```

### 2. Frontend (`frontend/`)

```bash
cd frontend
cp .env.example .env.local
# Ensure NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm install
npm run dev          # http://localhost:3000
```

## Pushing to GitHub

`.gitignore` protects `backend/.env`, `frontend/.env.local`, `node_modules/`, `.next/`, and local `backend/uploads/*`.

```bash
git init
git add .
git status           # Verify backend/.env and node_modules are NOT listed
git commit -m "Initial QUBIX full-stack portfolio"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## Deploying to Vercel + Backend Hosting

### Frontend on Vercel
1. Go to **Vercel → Add New Project** and import your GitHub repo.
2. Set **Root Directory** to `frontend`.
3. Add Environment Variable:
   - `NEXT_PUBLIC_API_URL` = `https://<your-deployed-backend>/api`
4. Click **Deploy**. (Framework Preset auto-detects **Next.js** via `frontend/vercel.json`.)

### Backend (Recommended: Render / Railway / VPS)
Because `backend/uploads/` uses local disk storage, deploy `backend/` to a persistent Node.js host (or switch `uploadController.js` to cloud storage such as Cloudinary / S3 before using an ephemeral host).

Set these environment variables on your backend host:
- `NODE_ENV=production`
- `PORT=5000` (or provider default)
- `MONGODB_URI` — your MongoDB Atlas connection string
- `JWT_SECRET` — strong random string
- `FRONTEND_URL` — your exact Vercel domain (e.g. `https://your-site.vercel.app`)
- `PUBLIC_API_URL` — your deployed backend URL (e.g. `https://your-api.onrender.com`)
- Optional: `SMTP_*` and `NOTIFY_EMAIL` for inquiry email alerts

> **MongoDB Atlas reminder:** Rotate your database password if it was ever shared, and ensure Atlas **Network Access** allows your backend host to connect.

## REST API Endpoints

- **Public**: `GET /api/health`, `GET /api/projects`, `GET /api/projects/featured`, `GET /api/projects/:slug`, `POST /api/contact`
- **Auth**: `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Admin (HTTP-only cookie)**: `GET|POST /api/admin/projects`, `GET|PUT|DELETE /api/admin/projects/:id`, `PATCH /api/admin/projects/:id/status`, `PATCH /api/admin/projects/:id/featured`, `POST /api/admin/upload/cover`, `POST /api/admin/upload/gallery`, `GET /api/admin/inquiries`, `GET|PATCH|DELETE /api/admin/inquiries/:id`
