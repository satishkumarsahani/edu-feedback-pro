# Deployment Checklist

## Pre-Deployment (Local)

### Code Preparation
- [ ] All code changes committed to Git
- [ ] No console.log() statements in production code
- [ ] All unused imports removed (or disabled check - already done)
- [ ] TypeScript compiles without errors: `npm run build`
- [ ] All tests passing (if applicable)
- [ ] Code reviewed by team

### Security Setup
- [ ] `.env` file created in backend with production values
- [ ] `JWT_SECRET` generated with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- [ ] Database credentials secured (not hardcoded in source)
- [ ] `.env` files added to `.gitignore`
- [ ] No sensitive data in `.env.example` files

### Environment Variables
- [ ] Backend: `DATABASE_URL` set to production MySQL
- [ ] Backend: `JWT_SECRET` set to secure random value (32+ chars)
- [ ] Backend: `NODE_ENV` set to "production"
- [ ] Frontend: `.env.production` created with production API URL
- [ ] Frontend: `VITE_API_URL` points to production backend endpoint

### Testing
- [ ] Run `npm run build` from root - should succeed
- [ ] Test login flow locally
- [ ] Test feedback submission
- [ ] Test all major user roles (Principal, HOD, Teacher, Student)
- [ ] Verify no console errors in browser DevTools
- [ ] Check network requests use correct API URL

---

## Railway Deployment

### Initial Setup
- [ ] Create Railway account at https://railway.app/
- [ ] Connect GitHub repository
- [ ] Create new Railway project

### Services Configuration

#### 1. Node.js Service (Backend)
- [ ] Service name: `feedback-backend` (or similar)
- [ ] Connected to GitHub repository
- [ ] Root directory: `.` (repository root)

**Build Configuration:**
```
Build Command: npm install --prefix backend && npm run build --prefix backend
Start Command: npm start --prefix backend
```

**Environment Variables:**
```
DATABASE_URL = ${{ MySQL.DATABASE_URL }}
JWT_SECRET = [Your secure random string]
NODE_ENV = production
PORT = ${{ PORT }}
```

#### 2. MySQL Service
- [ ] Service name: `feedback-db`
- [ ] Version: 8.0 or latest
- [ ] Copy DATABASE_URL from service config

#### 3. Optional: Web Service (Frontend)
If hosting frontend on Railway (alternative to Vercel):

**Build Configuration:**
```
Build Command: npm install && npm run build --prefix frontend
Start Command: npx serve -s frontend/dist -l 3000
```

**Environment Variables:**
```
VITE_API_URL = https://[backend-railway-url].up.railway.app/api
```

### Deployment Process

#### Step 1: Database Setup
- [ ] MySQL service running
- [ ] Note the `DATABASE_URL` from Railway
- [ ] Update backend service's DATABASE_URL environment variable
- [ ] Wait for backend to rebuild

#### Step 2: Backend Deployment
- [ ] Verify backend service shows "Build Success"
- [ ] Check logs for: "Server is running on port [PORT]"
- [ ] Test health endpoint: `GET /api/health`
- [ ] Note the Backend URL from Railway dashboard

#### Step 3: Frontend Deployment

**Option A: Vercel (Recommended)**
- [ ] Install Vercel CLI: `npm i -g vercel`
- [ ] Run: `vercel deploy`
- [ ] Set environment variable: `VITE_API_URL = [Backend-Railway-URL]/api`
- [ ] Verify frontend deployment succeeds

**Option B: Railway**
- [ ] Create new Web service in Railway
- [ ] Connect to GitHub
- [ ] Set build and start commands as shown above
- [ ] Wait for build to complete
- [ ] Note the Frontend URL

### Post-Deployment Verification

#### Backend Testing
- [ ] `curl https://[backend-url]/api/health`
- [ ] Response should be: `{"status":"ok","message":"Server is running"}`
- [ ] Check Railway logs for errors
- [ ] Verify database is connected (check logs)

#### Frontend Testing
- [ ] Open frontend URL in browser
- [ ] Should see login page
- [ ] No CORS errors in browser console
- [ ] API requests should go to production backend

#### Login Testing
- [ ] Login with default credentials:
  - Email: `admin@school.edu`
  - Password: `admin123`
- [ ] If fails, check:
  - Database connection is working
  - JWT_SECRET is correct and unchanged
  - API URL is correct in frontend

#### Functionality Testing
- [ ] Test viewing dashboards (Principal/HOD/Teacher/Student)
- [ ] Test submitting feedback
- [ ] Test viewing reports
- [ ] Test bulk operations (if applicable)

---

## Post-Deployment (Production)

### Critical Actions
- [ ] Change default admin password immediately
- [ ] Set up database backups (Railway > MySQL > Backups)
- [ ] Enable monitoring alerts
- [ ] Document deployment details

### Monitoring
- [ ] Set up error tracking (optional: Sentry, LogRocket)
- [ ] Monitor API response times
- [ ] Monitor database query performance
- [ ] Check logs daily for errors

### Maintenance
- [ ] Keep dependencies updated monthly
- [ ] Review security advisories: `npm audit`
- [ ] Monitor Railway usage and costs
- [ ] Plan for scaling if needed

### Rollback Plan
- [ ] Previous working commit: `git revert [commit-hash]`
- [ ] Push to GitHub
- [ ] Railway will auto-redeploy from main branch
- [ ] Verify previous version is working

---

## Troubleshooting During Deployment

| Issue | Solution |
|-------|----------|
| Build fails | Check Railway logs, ensure build commands are correct |
| Frontend can't reach API | Verify `VITE_API_URL` in frontend env vars, rebuild frontend |
| Database connection error | Check `DATABASE_URL` format, ensure MySQL service is running |
| Login fails | Verify database has tables (run migrations), check JWT_SECRET |
| CORS errors | Ensure backend has `cors()` middleware (it does ✓) |
| 502 Bad Gateway | Check backend service is running, review logs |

---

## Environment Variables Quick Reference

### Backend (.env)
```
DATABASE_URL=mysql://user:pass@host:3306/db
JWT_SECRET=long-random-string-min-32-chars
NODE_ENV=production
PORT=5000
```

### Frontend (.env.production)
```
VITE_API_URL=https://api.yourdomain.com/api
```

---

## Estimated Deployment Time
- **First time:** 45-60 minutes
- **Subsequent updates:** 5-10 minutes

## Support & Resources
- [Railway Documentation](https://docs.railway.app/)
- [Vercel Documentation](https://vercel.com/docs)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [Express.js Documentation](https://expressjs.com/)

---

**Last Updated:** 2026-06-08
**Status:** Ready for Deployment
