# School Student Feedback Management System - Deployment Guide

## Project Overview

**Project Type:** Full-Stack Application

### Technology Stack
- **Frontend:** React 19 + Vite + TypeScript + Tailwind CSS + React Router
- **Backend:** Express.js + Node.js + TypeScript
- **Database:** MySQL (via Prisma ORM)
- **Package Manager:** npm (monorepo structure)

### Project Structure
```
project-root/
├── frontend/              # React Vite application
│   ├── src/
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
├── backend/               # Express.js API server
│   ├── src/
│   ├── prisma/           # Database schema & migrations
│   ├── tsconfig.json
│   └── package.json
└── package.json          # Root workspace package
```

---

## 1. Deployment Type Analysis

| Aspect | Details |
|--------|---------|
| **Application Type** | Full Stack (Frontend + Backend + Database) |
| **Frontend Hosting** | Static SPA (Single Page Application) |
| **Backend Hosting** | Node.js API Server |
| **Database** | MySQL (self-managed or managed service) |
| **Separate Deployments** | Yes - Frontend and Backend should be deployed separately |

---

## 2. Recommended Hosting Platforms

### Option 1: Railway (RECOMMENDED for Full-Stack)
- **Advantages:** Single platform, easy PostgreSQL/MySQL setup, environment variables, auto-deployments from GitHub
- **Cost:** Pay-as-you-go
- **Setup Time:** 15 minutes
- **Best For:** Both frontend and backend on one platform

### Option 2: Railway (Backend) + Vercel (Frontend)
- **Advantages:** Vercel optimized for frontends, Railway for backends, both serverless-friendly
- **Cost:** Vercel free tier available, Railway pay-as-you-go
- **Setup Time:** 20 minutes
- **Best For:** Scalable frontends with simple backends

### Option 3: Render.com (Full-Stack)
- **Advantages:** Free tier available, similar to Railway
- **Cost:** Free tier (limited), paid tiers start at $7/month
- **Setup Time:** 15 minutes

---

## 3. Current Production Issues Found

### ❌ Critical Issues

1. **Hardcoded API URL in Frontend**
   - **File:** `frontend/src/api/client.ts` (Line 3)
   - **Current:** `const API_URL = 'http://localhost:5000/api';`
   - **Impact:** Frontend will fail in production
   - **Status:** ⚠️ MUST BE FIXED

2. **Hardcoded Database URL in Backend**
   - **File:** `backend/.env` (Line 1)
   - **Current:** `DATABASE_URL="mysql://root:Satish@9936@localhost:3306/feerbak_db"`
   - **Impact:** Database credentials exposed, won't work in production
   - **Status:** ⚠️ MUST BE FIXED

3. **Weak JWT Secret**
   - **File:** `backend/.env` (Line 2)
   - **Current:** `JWT_SECRET="supersecret_jwt_key_change_in_prod"`
   - **Impact:** Security vulnerability
   - **Status:** ⚠️ MUST BE FIXED

### ⚠️ Configuration Issues

4. **Frontend Missing Environment Variable Support**
   - Frontend doesn't read `.env` files during build
   - Vite config doesn't define build-time environment handling
   - **Solution:** Update vite.config.ts and api/client.ts

5. **No .env File for Frontend**
   - No way to configure API URL for different environments
   - **Solution:** Create `frontend/.env` and `frontend/.env.production`

---

## 4. Required Changes Before Deployment

### Step 1: Update Frontend API Client to Support Environment Variables

**File:** `frontend/src/api/client.ts`

```typescript
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to inject the JWT token if available
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
```

### Step 2: Create Frontend Environment Files

**File:** `frontend/.env` (Development)
```
VITE_API_URL=http://localhost:5000/api
```

**File:** `frontend/.env.production` (Production)
```
VITE_API_URL=https://api.yourdomain.com/api
```

### Step 3: Secure Backend .env File

**File:** `backend/.env` (Template for production)
```
DATABASE_URL="mysql://username:password@hostname:3306/database_name"
JWT_SECRET="your-secure-random-key-at-least-32-characters"
PORT=5000
NODE_ENV=production
```

### Step 4: Update .gitignore (Already should have these, verify)

Ensure these lines are in `.gitignore`:
```
# Environment files
.env
.env.local
.env.*.local
.env.production
backend/.env
frontend/.env.production

# Build outputs
/frontend/dist
/backend/dist

# Dependencies
node_modules/
```

### Step 5: Update Package Scripts (Already Done)

Root `package.json` already has:
```json
"scripts": {
  "build": "npm run build --prefix frontend",
  "dev": "concurrently \"npm run dev:backend\" \"npm run dev:frontend\""
}
```

---

## 5. Railway Deployment Guide

Railway is the recommended platform. It supports MySQL, Node.js, and can host the entire stack.

### 5.1 Railway Setup Steps

#### Step 1: Prepare Your Code

```bash
# Ensure all changes are committed
git add .
git commit -m "Production deployment setup"
git push origin main
```

#### Step 2: Create Railway Project

1. Go to https://railway.app/
2. Sign up with GitHub
3. Click "Create New Project"
4. Select "Deploy from GitHub repo"
5. Select your repository
6. Railway will detect `package.json` and create a Node.js service

#### Step 3: Add MySQL Database

1. In Railway dashboard, click "Add Service"
2. Select "MySQL"
3. Configure:
   - Version: 8.0 or latest
   - Name: `feedback-db`

#### Step 4: Configure Environment Variables

In Railway dashboard for Backend Service:
```
DATABASE_URL = ${{ MySQL.DATABASE_URL }}
JWT_SECRET = [Generate a secure 32-char string]
NODE_ENV = production
PORT = ${{ PORT }}
```

#### Step 5: Update Build and Start Commands

**Build Command:**
```bash
npm install --prefix backend && npm run build --prefix backend
```

**Start Command:**
```bash
npm start --prefix backend
```

**Working Directory:** Leave as root (project root)

#### Step 6: Deploy Frontend to Railway

For the same Railway project:
1. Add another service for Frontend
2. **Build Command:** 
   ```bash
   npm install && npm run build --prefix frontend
   ```
3. **Start Command:**
   ```bash
   npx serve -s frontend/dist -l 3000
   ```
4. **Environment Variables for Frontend Build:**
   ```
   VITE_API_URL = [Your Backend API URL from Railway]
   ```

#### Step 7: Obtain and Configure URLs

After deployment, Railway provides URLs:
- Backend: `https://xxxx-production.up.railway.app`
- Frontend: `https://yyyy-production.up.railway.app`

Update Frontend environment variables on Railway:
```
VITE_API_URL = https://xxxx-production.up.railway.app/api
```

---

## 6. Alternative: Vercel (Frontend) + Railway (Backend)

### Frontend Deployment on Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from project root
vercel

# You'll be prompted to:
# - Connect GitHub
# - Select root directory (frontend/)
# - Configure build: npm run build --prefix frontend
# - Configure output: frontend/dist
```

**Environment Variables on Vercel:**
```
VITE_API_URL = https://your-railway-backend.up.railway.app/api
```

### Backend on Railway (Same as Step 5)

---

## 7. Build & Start Commands Summary

### Backend Commands
```bash
# Install dependencies
npm install --prefix backend

# Development
npm run dev --prefix backend

# Build
npm run build --prefix backend

# Start production
npm start --prefix backend
```

### Frontend Commands
```bash
# Install dependencies
npm install --prefix frontend

# Development
npm run dev --prefix frontend

# Build
npm run build --prefix frontend

# Preview production build
npm run preview --prefix frontend
```

### Full Stack (From Root)
```bash
# Install all
npm install --prefix backend && npm install --prefix frontend

# Build all
npm run build

# Run all (requires concurrently)
npm run dev
```

---

## 8. Database Migration Steps

### Before Deployment:

```bash
# Generate Prisma client
npx prisma generate

# Run migrations (creates tables)
npx prisma migrate deploy

# Seed database with initial admin user
npx prisma db seed
```

### On Railway (in Build Command):
```bash
npm install --prefix backend && \
npm run build --prefix backend && \
npx prisma migrate deploy --skip-generate
```

### Default Admin Credentials (from seed.ts)
- Email: `admin@school.edu`
- Password: `admin123`
- **⚠️ CHANGE IMMEDIATELY AFTER FIRST LOGIN**

---

## 9. Required Environment Variables Checklist

### Backend (.env file)
- [ ] `DATABASE_URL` - MySQL connection string
- [ ] `JWT_SECRET` - Secure random string (min 32 chars)
- [ ] `PORT` - Server port (default: 5000)
- [ ] `NODE_ENV` - "production" for prod, "development" for dev

### Frontend (.env.production file)
- [ ] `VITE_API_URL` - Backend API endpoint (e.g., https://api.domain.com/api)

---

## 10. Production Deployment Checklist

- [ ] Update `frontend/src/api/client.ts` to use environment variables
- [ ] Create `frontend/.env.production` with production API URL
- [ ] Update `backend/.env` with production database URL
- [ ] Generate and set strong `JWT_SECRET` in backend
- [ ] Ensure `.env` files are in `.gitignore`
- [ ] Run `npm run build` locally and verify no errors
- [ ] Test login and feedback submission locally
- [ ] Set up MySQL database (Railway, AWS RDS, or self-hosted)
- [ ] Deploy backend first, get API URL
- [ ] Deploy frontend with correct backend API URL
- [ ] Test end-to-end on production
- [ ] Change default admin password
- [ ] Set up SSL/TLS certificates (Railway auto-provides)
- [ ] Monitor logs on Railway dashboard

---

## 11. Troubleshooting

### Frontend can't connect to backend
- **Cause:** CORS not enabled or wrong API URL
- **Solution:** 
  - Check backend has `cors()` middleware (it does ✓)
  - Verify `VITE_API_URL` in frontend environment
  - Check network tab in browser DevTools

### Database connection fails
- **Cause:** Wrong connection string or database not running
- **Solution:**
  - Verify `DATABASE_URL` format
  - Ensure MySQL database exists
  - Check credentials and hostname
  - Run `npx prisma db push` to create tables

### Build fails
- **Cause:** Missing dependencies or TypeScript errors
- **Solution:**
  - Clear `node_modules` and reinstall
  - Check for unused imports (already fixed ✓)
  - Verify TypeScript config

---

## 12. Monitoring & Logs

### Railway Dashboard
- View logs in real-time
- Monitor CPU/Memory usage
- Check deployment status
- Manage environment variables

### Backend Logs
```
Server is running on port 5000
```

### Frontend Logs
Check browser console for API errors

---

## 13. Next Steps After Successful Deployment

1. **Set up automated backups** of MySQL database
2. **Enable audit logging** in backend for security
3. **Configure email/SMS notifications** (future feature)
4. **Set up monitoring alerts** for server uptime
5. **Regular security updates** for dependencies
6. **Performance optimization:**
   - Enable caching headers
   - Compress API responses
   - Optimize image assets
   - Implement pagination on large datasets

---

## Summary

```
PROJECT: School Student Feedback Management System

DEPLOYMENT TYPE:      Full-Stack Application

TECH STACK:
  Frontend:  React 19 + Vite + TypeScript + Tailwind CSS
  Backend:   Express.js + Node.js + TypeScript + Prisma
  Database:  MySQL

RECOMMENDED PLATFORM: Railway (both frontend & backend)

CRITICAL FIXES NEEDED:
  ❌ 1. Update frontend/src/api/client.ts (hardcoded localhost)
  ❌ 2. Create frontend/.env.production (missing env support)
  ❌ 3. Update backend/.env (hardcoded credentials)
  ❌ 4. Generate strong JWT_SECRET

BUILD COMMANDS:
  Frontend: npm run build --prefix frontend
  Backend:  npm run build --prefix backend
  Root:     npm run build

START COMMANDS:
  Frontend: npx serve -s frontend/dist -l 3000
  Backend:  npm start --prefix backend

DEPLOYMENT TIME: 30-45 minutes (with Railway)
```
