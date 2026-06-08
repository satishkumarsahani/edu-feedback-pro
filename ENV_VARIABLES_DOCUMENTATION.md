# Environment Variables Documentation

## Overview
This application uses environment variables to configure behavior across different environments (development, staging, production).

## Backend Environment Variables

### Required Variables

#### DATABASE_URL
- **Type:** String (Connection String)
- **Required:** Yes
- **Example:** `mysql://user:password@localhost:3306/feerbak_db`
- **Format:** `mysql://[username]:[password]@[host]:[port]/[database]`
- **Description:** MySQL database connection string used by Prisma ORM
- **Security:** Store securely, never commit to version control
- **Production:** Use managed database service (Railway MySQL, AWS RDS, etc.)

#### JWT_SECRET
- **Type:** String
- **Required:** Yes
- **Minimum Length:** 32 characters (recommended)
- **Example:** `your-super-secret-jwt-key-with-at-least-32-characters-long`
- **Description:** Secret key for signing JWT tokens
- **Security:** 
  - Generate using: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
  - Store in secure vault
  - Rotate periodically
  - Never share or commit to version control

#### PORT
- **Type:** Integer
- **Required:** No
- **Default:** 5000
- **Range:** 1024-65535
- **Description:** Port on which Express server listens
- **Production:** Use port provided by hosting platform (Railway, Render, etc.)

#### NODE_ENV
- **Type:** String (Enum)
- **Required:** No
- **Default:** development
- **Valid Values:** 
  - `development` - Enables verbose logging, stack traces
  - `production` - Optimized, minimal logging
  - `staging` - Production-like environment for testing
- **Description:** Determines application behavior and logging level

### Optional Backend Variables

#### DEBUG_QUERIES
- **Type:** Boolean
- **Default:** false
- **Description:** Log all Prisma database queries (development only)
- **Example:** `DEBUG_QUERIES=true`

---

## Frontend Environment Variables

### Build-Time Variables (Vite)
Frontend variables are embedded during build and are read-only at runtime.

#### VITE_API_URL
- **Type:** String (URL)
- **Required:** Yes
- **Default:** http://localhost:5000/api
- **Example Production:** https://api.feedback-system.com/api
- **Description:** Backend API base URL for frontend requests
- **Usage:** Used in `src/api/client.ts` via `import.meta.env.VITE_API_URL`
- **Important:** 
  - Must be set before building frontend
  - Different values for development vs production
  - Use `.env` for development, `.env.production` for production

### Optional Frontend Variables

#### VITE_APP_NAME
- **Type:** String
- **Default:** School Feedback System
- **Description:** Application name (for future use)

#### VITE_LOG_LEVEL
- **Type:** String
- **Default:** warn
- **Valid Values:** error, warn, info, debug
- **Description:** Console logging level

---

## Environment Files Structure

### Development (.env files)

**frontend/.env** (development)
```
VITE_API_URL=http://localhost:5000/api
```

**backend/.env** (development - local MySQL)
```
DATABASE_URL=mysql://root:password@localhost:3306/feerbak_db
JWT_SECRET=dev-secret-key-not-for-production
PORT=5000
NODE_ENV=development
```

### Production (.env files)

**frontend/.env.production** (production)
```
VITE_API_URL=https://api.yourdomain.com/api
```

**backend/.env** (production - managed database)
```
DATABASE_URL=mysql://user:securePassword@railway.app:3306/railway
JWT_SECRET=long-secure-random-string-min-32-chars
PORT=5000
NODE_ENV=production
```

---

## Environment Setup by Platform

### Local Development
```bash
# Backend
DATABASE_URL=mysql://root:password@localhost:3306/feerbak_db
JWT_SECRET=dev-secret-key
PORT=5000
NODE_ENV=development

# Frontend
VITE_API_URL=http://localhost:5000/api
```

### Railway Deployment
```bash
# Backend (auto-set by Railway)
DATABASE_URL=${{ MySQL.DATABASE_URL }}
JWT_SECRET=[Generate random string]
PORT=${{ PORT }}
NODE_ENV=production

# Frontend (set in Railway dashboard)
VITE_API_URL=https://[railway-backend-url].up.railway.app/api
```

### Vercel + Railway Setup
```bash
# Backend (Railway)
DATABASE_URL=[Railway MySQL URL]
JWT_SECRET=[Random 32+ char string]
NODE_ENV=production
PORT=5000

# Frontend (Vercel)
VITE_API_URL=https://[railway-backend].up.railway.app/api
```

---

## Generating Secure JWT_SECRET

### Method 1: Node.js (Recommended)
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Method 2: OpenSSL
```bash
openssl rand -hex 32
```

### Method 3: Online Tools
- Use a random string generator: https://randomkeygen.com/
- Copy the value (CodeIgniter, Laravel, or similar 256-bit)

### Result
```
a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0
```

---

## Validation Checklist

Before deploying to production, verify:

- [ ] `DATABASE_URL` points to production MySQL database
- [ ] `JWT_SECRET` is at least 32 characters
- [ ] `JWT_SECRET` is randomly generated (not hardcoded)
- [ ] `NODE_ENV` is set to "production"
- [ ] `VITE_API_URL` points to production API endpoint
- [ ] All sensitive variables are in `.env` (never in `.env.example`)
- [ ] `.env` files are in `.gitignore`
- [ ] No hardcoded URLs in source code
- [ ] Database user has minimal required permissions
- [ ] Credentials follow secure practices (no special chars breaking MySQL URLs)

---

## Troubleshooting

### Database Connection Fails
- Verify `DATABASE_URL` format: `mysql://user:pass@host:3306/db`
- Check username and password are correct
- Ensure database exists
- Check firewall allows connection

### Frontend Can't Connect to Backend
- Verify `VITE_API_URL` is correct
- Check frontend was rebuilt after .env change
- Verify backend is running and accessible
- Check CORS is enabled (backend has cors() middleware)

### JWT Token Errors
- Ensure `JWT_SECRET` matches between deployment environments
- If changed, users must re-login
- Verify secret is not truncated in environment variable

### Build Fails with Undefined Variables
- Ensure `.env` file exists in project root
- Variables must start with `VITE_` for frontend
- Restart dev server after changing .env
- For production build: `npm run build` uses `.env.production`

---

## Security Best Practices

1. **Never commit .env files to Git**
   - Use `.env.example` as template
   - Add `.env` to `.gitignore`

2. **Use Strong Secrets**
   - Minimum 32 characters for JWT_SECRET
   - Use random string generators
   - Rotate periodically

3. **Secure Database Credentials**
   - Use strong passwords
   - Restrict user permissions to minimum needed
   - Use SSL/TLS for connections

4. **Environment Isolation**
   - Separate credentials for dev, staging, production
   - Never use production credentials in development

5. **Audit & Monitor**
   - Log access attempts
   - Monitor failed logins
   - Review security logs regularly

---

## Reference: Variable Location Usage

| Variable | File | Used In | Type |
|----------|------|---------|------|
| DATABASE_URL | backend/.env | Prisma ORM | Runtime |
| JWT_SECRET | backend/.env | JWT utils | Runtime |
| PORT | backend/.env | Express server | Runtime |
| NODE_ENV | backend/.env | Error handling | Runtime |
| VITE_API_URL | frontend/.env | Build time | Build-time |

---

For more information, see [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
