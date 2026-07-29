# ProServe — Service Provider Onboarding Portal

Production-oriented full-stack onboarding platform for service providers (similar in concept to Urban Company / ExtraHand).

## Stack

| Layer | Technologies |
|--------|----------------|
| Frontend | React, Vite, JavaScript, Tailwind CSS, Redux Toolkit, React Router, React Hook Form, Zod, Axios, Framer Motion, Lucide React |
| Backend | Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, Multer, Zod, Helmet, CORS |
| Database | MongoDB |

## Project structure

```text
ass/
├── server/          # Express API
├── frontend/        # React client (Vite)
└── README.md
```

## Prerequisites

- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas URI)

## Setup

### 1. Backend

```bash
cd server
cp .env.example .env
# Edit .env — set MONGODB_URI and JWT_SECRET
npm install
npm run seed    # categories + demo admin & provider
npm run dev
```

API: `http://localhost:5000`

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

App: `http://localhost:5173`

## Demo accounts (after seed)

| Role | Email | Password |
|------|--------|----------|
| Admin | admin@providerportal.com | Admin@123456 |
| Provider | provider@demo.com | Provider@123 |

## Features

### Service provider
- Register / login with JWT
- Multi-step onboarding (profile, categories, skills, location, documents, review)
- Draft save & final submit
- Application status timeline
- Document upload (Multer) with validation
- Dashboard with completion & next steps
- Resubmit after rejection

### Admin
- Analytics dashboard
- Provider list (search, filters, pagination)
- Provider detail, documents, approve/reject
- Category CRUD
- Role-based access (providers cannot access admin APIs)

## API overview

- `POST /api/auth/register` · `POST /api/auth/login` · `GET /api/auth/me`
- `GET/PUT /api/providers/profile` · `GET /api/providers/dashboard`
- `GET /api/categories`
- `POST /api/documents/upload` · `GET /api/documents`
- `GET /api/applications/me` · `POST /api/applications/submit`
- `GET /api/admin/dashboard/stats` · `GET /api/admin/providers` · etc.

## Production notes

- Change `JWT_SECRET` and use HTTPS in production
- Store uploads on S3 or similar for scale
- Set `CLIENT_URL` to your frontend origin for CORS

## Scripts

| Location | Command | Description |
|----------|---------|-------------|
| server | `npm run dev` | API with watch mode |
| server | `npm run seed` | Seed categories & demo users |
| frontend | `npm run dev` | Vite dev server |
| frontend | `npm run build` | Production build |
