# Project Collaboration and Issue Tracking System

## Project Structure

- `backend/` - Node.js + Express + MongoDB API
- `frontend/` - React + React Router + Axios app

## Environment Setup

### Backend env

1. `cd backend`
2. Copy `.env.example` to `.env`
3. Configure values:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `CLIENT_URL=http://localhost:5173`

### Frontend env

1. `cd frontend`
2. Copy `.env.example` to `.env`
3. Keep `VITE_API_BASE_URL=http://localhost:5000/api`

## Run Locally

### Start backend

1. `cd backend`
2. `npm install`
3. `npm run dev`

### Start frontend

1. `cd frontend`
2. `npm install`
3. `npm run dev`

## Test Credentials

Use these sample credentials after registering through the UI/API:

- Admin: `admin@example.com` / `Admin@123`
- Member: `member@example.com` / `Member@123`

Create accounts with:

- `POST /api/auth/register`
- Body example:
  - `{"name":"Admin User","email":"admin@example.com","password":"Admin@123","role":"admin"}`
  - `{"name":"Member User","email":"member@example.com","password":"Member@123","role":"member"}`

## Core API Paths

- Auth: `/api/auth/register`, `/api/auth/login`
- Projects: `/api/projects`
- Issues: `/api/issues`, `/api/issues/my`
- Dashboard: `/api/dashboard/admin`, `/api/dashboard/member`
