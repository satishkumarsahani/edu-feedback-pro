# Railway Deployment Configuration
# This file provides the necessary configurations for deploying on Railway

## Backend Service Configuration

### Build Command
npm install --prefix backend && npm run build --prefix backend

### Start Command
npm start --prefix backend

### Environment Variables
# Set these in Railway Dashboard for Backend Service:
DATABASE_URL=mysql://user:password@host:3306/feerbak_db
JWT_SECRET=your-secure-jwt-secret-min-32-chars
NODE_ENV=production
PORT=5000

---

## Frontend Service Configuration (Optional - can use Vercel instead)

### Build Command
npm install && npm run build --prefix frontend

### Start Command
npx serve -s frontend/dist -l 3000

### Environment Variables
# Set this in Railway Dashboard during frontend build:
VITE_API_URL=https://your-backend-railway-url.up.railway.app/api

---

## Database Service Configuration

1. Add MySQL service in Railway
2. Use generated DATABASE_URL from Railway
3. Prisma will automatically handle migrations

---

## Deployment Steps

1. Connect your GitHub repository to Railway
2. Create a new Railway project
3. Add Services:
   - Node.js (for backend)
   - MySQL (for database)
   - Optional: Web (for frontend)
4. Configure environment variables as listed above
5. Deploy from GitHub

See DEPLOYMENT_GUIDE.md for complete instructions.
