# JS Test Platform

A full-stack JavaScript test platform with Google OAuth, anti-cheat enforcement, and an admin dashboard.

## Stack
- **Frontend**: React 18 + Vite + React Router v6
- **Backend**: Express + Passport (Google OAuth 2.0) + JWT + Mongoose
- **Database**: MongoDB Atlas

---

## Quick Setup

### 1. Clone / open the project
```
cd jstest-platform
```

### 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env
# Fill in your values in .env (see below)
npm run dev
```

### 3. Frontend setup
```bash
cd frontend
npm install
cp .env.example .env   # only VITE_API_URL if needed
npm run dev
```

---

## Environment Variables (`backend/.env`)

| Variable | Description |
|---|---|
| `MONGODB_URI` | Your MongoDB Atlas connection string |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth 2.0 Client Secret |
| `GOOGLE_CALLBACK_URL` | `http://localhost:5000/api/auth/google/callback` |
| `JWT_SECRET` | Long random string for signing JWTs |
| `SESSION_SECRET` | Long random string for express-session |
| `CLIENT_URL` | `http://localhost:5173` |
| `ADMIN_EMAILS` | Comma-separated Gmail addresses that get admin role |

---

## Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project → **APIs & Services → Credentials**
3. Create **OAuth 2.0 Client ID** (Web application)
4. Authorised redirect URIs:
   - `http://localhost:5000/api/auth/google/callback`
5. Copy **Client ID** and **Client Secret** into `backend/.env`

---

## Admin Access

Set `ADMIN_EMAILS=youremail@gmail.com` in `.env`.  
Any user logging in with that email gets the `admin` role automatically.  
Admin route: `/admin`

---

## Test Details

| Section | Count | Type |
|---|---|---|
| Basic JavaScript | 5 | MCQ + MSQ |
| DOM Manipulation | 10 | MCQ + MSQ |
| Async JS & Promises | 10 | MCQ + MSQ |

- **MCQ**: single correct answer
- **MSQ**: multiple correct answers (all must be selected for mark)
- **Marks**: 1 per question, 25 total
- **Time limit**: 60 minutes

---

## Anti-Cheat Features

- Fullscreen enforced on test start — exits are detected and logged
- Tab/window switching detected via `visibilitychange`
- Copy, paste, cut, and right-click blocked during test
- DevTools shortcuts blocked (F12, Ctrl+Shift+I/J/C, Ctrl+U)
- One submission per student (enforced at DB level with unique index)
- All violation counts stored in MongoDB with the result

---

## Running in Production

1. Set `NODE_ENV=production` in backend `.env`
2. Build frontend: `cd frontend && npm run build`
3. Serve the `frontend/dist` folder via your CDN or Express static middleware
4. Update `CLIENT_URL` and `GOOGLE_CALLBACK_URL` to your production domain
