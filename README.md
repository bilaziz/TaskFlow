# Project Collaboration and Issue Tracking System

Full-stack MERN app:

- `backend/` - Express + MongoDB API
- `frontend/` - React (Vite) client

## 1) Run Locally

### Backend

1. Go to backend folder:
   - `cd backend`
2. Create env file:
   - copy `backend/.env.example` to `backend/.env`
3. Update values in `backend/.env`:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `CLIENT_URL=http://localhost:5173`
   - `CORS_ORIGINS=http://localhost:5173`
4. Install and run:
   - `npm install`
   - `npm run dev`

