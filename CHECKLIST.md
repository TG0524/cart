# Setup Checklist

Use this checklist to get your Khözör game up and running.

## ✅ Prerequisites

- [ ] Node.js 18+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] PostgreSQL database OR Supabase account

## ✅ Initial Setup

- [ ] Clone/download the project
- [ ] Run `npm install`
- [ ] Copy `.env.example` to `.env`
- [ ] Update `DATABASE_URL` in `.env` with your database connection string
- [ ] Update `NEXT_PUBLIC_WS_URL` if needed (default: http://localhost:3000)

## ✅ Database Setup

- [ ] Run `npx prisma migrate dev --name init`
- [ ] Run `npx prisma generate`
- [ ] Verify database tables created (User, Session, Room, Player, Match)

## ✅ Development

- [ ] Run `npm run dev`
- [ ] Open http://localhost:3000 in browser
- [ ] Create a test room
- [ ] Open another browser tab/window
- [ ] Join the room with the code
- [ ] Start a game
- [ ] Test gameplay (attack, defend, pickup)

## ✅ Testing

- [ ] Run `npm test`
- [ ] Verify all 11 tests pass
- [ ] Check test coverage if needed

## ✅ Production Deployment

### Database (Supabase)
- [ ] Create Supabase project
- [ ] Get connection string from Settings → Database
- [ ] Run `DATABASE_URL="..." npx prisma migrate deploy`

### Application (Railway/Fly.io/Vercel)
- [ ] Choose deployment platform
- [ ] Set environment variables:
  - [ ] `DATABASE_URL`
  - [ ] `NEXT_PUBLIC_WS_URL`
- [ ] Deploy application
- [ ] Test production deployment

## ✅ Post-Deployment

- [ ] Test room creation
- [ ] Test multiplayer with friends
- [ ] Verify WebSocket connections work
- [ ] Test on mobile devices
- [ ] Monitor for errors

## 🎮 Ready to Play!

Once all checkboxes are complete, your Khözör game is ready for players!

## Need Help?

- **Quick Start**: See `QUICKSTART.md`
- **Full Documentation**: See `README.md`
- **Deployment Guide**: See `DEPLOYMENT.md`
- **Project Overview**: See `PROJECT_SUMMARY.md`

## Common Issues

### Database Connection Error
```bash
# Check your DATABASE_URL format
postgresql://user:password@host:5432/database?schema=public
```

### Port Already in Use
```bash
# Change port in .env
PORT=3001
```

### Tests Failing
```bash
# Clear cache and reinstall
rm -rf node_modules .next
npm install
npm test
```

### WebSocket Not Connecting
```bash
# Make sure NEXT_PUBLIC_WS_URL matches your server
# For local: http://localhost:3000
# For production: https://your-domain.com
```
