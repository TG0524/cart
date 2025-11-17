# Deployment Guide

## Option 1: Railway (Recommended)

Railway supports both Next.js and Socket.IO in a single deployment.

### Steps:

1. **Create Railway Account**: https://railway.app

2. **Create New Project**:
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Connect your repository

3. **Add PostgreSQL**:
   - Click "New" → "Database" → "PostgreSQL"
   - Railway will automatically set DATABASE_URL

4. **Configure Environment Variables**:
   ```
   NEXT_PUBLIC_WS_URL=https://your-app.railway.app
   ```

5. **Deploy**:
   - Railway will automatically detect Next.js and deploy
   - Run migrations: `npx prisma migrate deploy`

## Option 2: Fly.io

### Steps:

1. **Install Fly CLI**:
   ```bash
   curl -L https://fly.io/install.sh | sh
   ```

2. **Login**:
   ```bash
   fly auth login
   ```

3. **Create fly.toml**:
   ```toml
   app = "huzur-web"
   
   [build]
     builder = "heroku/buildpacks:20"
   
   [[services]]
     internal_port = 3000
     protocol = "tcp"
   
     [[services.ports]]
       handlers = ["http"]
       port = 80
   
     [[services.ports]]
       handlers = ["tls", "http"]
       port = 443
   ```

4. **Deploy**:
   ```bash
   fly launch
   fly deploy
   ```

5. **Set Environment Variables**:
   ```bash
   fly secrets set DATABASE_URL="your-postgres-url"
   fly secrets set NEXT_PUBLIC_WS_URL="https://your-app.fly.dev"
   ```

## Option 3: Vercel + Separate Socket.IO Server

### Next.js on Vercel:

1. **Deploy to Vercel**:
   ```bash
   npm i -g vercel
   vercel
   ```

2. **Configure Environment Variables** in Vercel dashboard:
   - `DATABASE_URL`
   - `NEXT_PUBLIC_WS_URL` (point to Socket.IO server)

### Socket.IO Server on Railway:

1. Create a separate repository with just the Socket.IO server
2. Deploy to Railway
3. Update `NEXT_PUBLIC_WS_URL` in Vercel to point to Railway URL

## Database Setup (Supabase)

1. **Create Supabase Project**: https://supabase.com

2. **Get Connection String**:
   - Go to Settings → Database
   - Copy "Connection string" (Direct connection)

3. **Run Migrations**:
   ```bash
   DATABASE_URL="your-supabase-url" npx prisma migrate deploy
   ```

## Post-Deployment

### Run Database Migrations:

```bash
npx prisma migrate deploy
npx prisma generate
```

### Verify Deployment:

1. Visit your app URL
2. Create a room
3. Test gameplay with multiple browser tabs

## Environment Variables Checklist

- [ ] `DATABASE_URL` - PostgreSQL connection string
- [ ] `NEXT_PUBLIC_WS_URL` - WebSocket server URL
- [ ] `PORT` (optional) - Server port (default: 3000)

## Troubleshooting

### WebSocket Connection Failed

Make sure `NEXT_PUBLIC_WS_URL` is set correctly and uses `https://` for production.

### Database Connection Error

Verify DATABASE_URL format:
```
postgresql://user:password@host:5432/database?schema=public
```

### Build Errors

Clear cache and rebuild:
```bash
rm -rf .next node_modules
npm install
npm run build
```
