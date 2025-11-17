# Quick Start Guide

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database (or Supabase account)

## Setup in 5 Minutes

### 1. Configure Database

Edit `.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/huzur?schema=public"
NEXT_PUBLIC_WS_URL="http://localhost:3000"
```

For Supabase:
1. Go to https://supabase.com
2. Create a new project
3. Go to Settings → Database → Connection String
4. Copy the connection string and update `.env`

### 2. Initialize Database

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 3. Run the App

```bash
npm run dev
```

Visit http://localhost:3000

## How to Play

1. Click "Өрөө нээх" (Create Room) on the home page
2. Share the room code with friends or play with bots
3. Toggle "Багийн тоглолт" for 2v2 team mode
4. Click "Эхлүүлэх" (Start Game)

### Game Controls

- **Довтлох** (Attack): Play selected card(s) to attack
- **Хамгаалах** (Defend): Play a card to defend against attack
- **Авч авах** (Pick Up): Take all table cards if you can't defend
- **Дамжих** (Pass): End your attack phase

### Card Rules

- **Defense**: Must play higher card of same suit OR any trump
- **Trump**: Trump suit shown at top (determined by bottom card of deck)
- **Winning**: Empty your hand when deck is empty

## Testing

```bash
npm test
```

## Deployment

See README.md for full deployment instructions.

## Troubleshooting

### Database Connection Error

Make sure PostgreSQL is running and DATABASE_URL is correct.

### Port Already in Use

Change the port in `.env`:
```env
PORT=3001
```

### Socket.IO Connection Issues

Make sure NEXT_PUBLIC_WS_URL matches your server URL.
