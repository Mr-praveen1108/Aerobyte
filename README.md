# Cargo Service Delivery Management System

A full-stack cargo delivery management platform with real-time tracking, fleet management, role-based access control, and analytics dashboards.

## Project Structure

```
Aerobyte/
├── backend/          # Node.js + Express + MongoDB API
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   ├── utils/
│   └── server.js
├── frontend/         # React + Vite + Tailwind CSS
│   └── src/
├── docs/
│   ├── API.md
│   └── SCHEMA.sql
└── README.md
```

## Tech Stack

| Layer    | Technologies                                      |
|----------|---------------------------------------------------|
| Frontend | React 18, Vite, React Router, Axios, Tailwind CSS, Recharts |
| Backend  | Node.js, Express.js, MongoDB (Mongoose)           |
| Auth     | JWT, bcrypt password hashing, role-based access   |

## Prerequisites

- Node.js 18+
- MongoDB 6+ (running locally or MongoDB Atlas)

## Setup Instructions

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run seed    # Populate database with sample data
npm run dev     # Start server on http://localhost:5000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev     # Start app on http://localhost:3000
```

## Demo Credentials

| Role     | Email                        | Password    |
|----------|------------------------------|-------------|
| Admin    | admin@cargodelivery.com      | admin123    |
| Customer | customer@cargodelivery.com   | customer123 |
| Driver   | driver@cargodelivery.com     | driver123   |

## Features

- **Authentication** — Register, login, JWT-based sessions
- **Role-based Access** — Admin, Customer, Driver permissions
- **Shipment Management** — Create, view, update, delete shipments
- **Tracking** — Auto-generated tracking numbers with delivery timeline
- **Fleet Management** — Drivers and vehicles CRUD (Admin)
- **Dashboard** — Stats cards, charts, recent shipments
- **Reports** — Revenue analytics, status breakdown, monthly charts
- **Search & Filter** — Search shipments by tracking #, name, cargo type
- **Pagination** — Paginated shipment list

## API Documentation

See [docs/API.md](docs/API.md) for complete API reference.

## Database Schema

See [docs/SCHEMA.sql](docs/SCHEMA.sql) for SQL-equivalent schema reference (MongoDB collections documented).

## User Roles

| Role     | Permissions                                              |
|----------|----------------------------------------------------------|
| Admin    | Full access — drivers, vehicles, reports, delete shipments |
| Customer | Create/view own shipments, track shipments               |
| Driver   | View shipments, update shipment status                   |

## Environment Variables

| Variable     | Description                  | Default                              |
|--------------|------------------------------|--------------------------------------|
| PORT         | Server port                  | 5000                                 |
| MONGODB_URI  | MongoDB connection string    | mongodb://localhost:27017/cargo_delivery |
| JWT_SECRET   | JWT signing secret           | (required)                           |
| JWT_EXPIRE   | Token expiration             | 7d                                   |
| NODE_ENV     | Environment                  | development                          |
| FRONTEND_URL | Allowed CORS origin (prod)   | (optional)                           |

### Frontend (`frontend/.env`)

| Variable       | Description                         | Default   |
|----------------|-------------------------------------|-----------|
| VITE_API_URL   | Backend API URL (required on Render) | `/api` (local proxy) |

## Deploy on Render

Deploy **two services** from [github.com/Mr-praveen1108/Aerobyte](https://github.com/Mr-praveen1108/Aerobyte).

### 1. Backend (Web Service)

| Setting         | Value              |
|-----------------|--------------------|
| Root Directory  | `backend`          |
| Build Command   | `npm install`      |
| Start Command   | `npm start`        |

**Environment variables:** `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRE`, `NODE_ENV=production`, `FRONTEND_URL=https://your-frontend.onrender.com`

After deploy, run **Shell** once: `npm run seed`

### 2. Frontend (Web Service or Static Site)

**Web Service (recommended with this repo):**

| Setting         | Value                              |
|-----------------|------------------------------------|
| Root Directory  | `frontend`                         |
| Build Command   | `npm install && npm run build`     |
| Start Command   | `npm start`                        |

**Environment variable (set before build):**

```
VITE_API_URL=https://your-backend.onrender.com/api
```

**Static Site alternative:** same build command, Publish Directory `dist`, no start command.

> `VITE_API_URL` is embedded at **build time**. Redeploy frontend after changing it.
