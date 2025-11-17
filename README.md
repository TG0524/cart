# ХӨЗӨР (Khözör) - Mongolian Card Game

A production-ready multiplayer Mongolian Khözör card game web application with real-time gameplay, team mode, and variable hand sizes.

## Features

- **Authentic Mongolian Khözör**: 40-card deck (2, 3, 7-A, no 4, 5, 6)
- **Variable Hand Size**: 7 cards (2 players), 6 cards (3-4 players), 5 cards (5-6 players)
- **Team Mode**: 2v2 gameplay with strategic partnerships
- **Trump System**: Trump suit determined by bottom card of stock
- **Real-time Multiplayer**: Socket.IO for instant game updates
- **Bot Players**: Play against AI opponents
- **Clean UI**: Tailwind CSS + shadcn/ui components
- **Mongolian Language**: Full Mongolian UI translations

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS 4, shadcn/ui
- **State Management**: Zustand
- **Real-time**: Socket.IO
- **Database**: Prisma + PostgreSQL (Supabase)
- **Testing**: Vitest + React Testing Library

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Database

Update `.env` with your Supabase PostgreSQL connection:

```env
DATABASE_URL="postgresql://user:password@host:5432/database?schema=public"
NEXT_PUBLIC_WS_URL="http://localhost:3000"
```

### 3. Initialize Database

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

## Game Rules

### Basic Gameplay

1. **Attack Phase**: Attacker plays one or more cards
2. **Defend Phase**: Defender must cover each attack card with:
   - Higher card of same suit, OR
   - Any trump card (if attack is non-trump), OR
   - Higher trump (if attack is trump)
3. **Pickup**: If defender cannot defend, they pick up all table cards
4. **Cleanup**: After successful defense or pickup, players draw from stock

### Trump (Хөзөр)

- Trump suit is determined by the bottom card of the stock pile
- Trump cards beat all non-trump cards
- Trump vs trump requires higher rank

### Winning

- Players who empty their hand (when stock is empty) join the winner order
- Last player remaining is the "дуррак" (fool)
- In team mode, both team members must finish before opponents

## Project Structure

```
huzur-web/
├── src/
│   ├── app/              # Next.js pages
│   │   ├── page.tsx      # Landing page
│   │   └── room/[code]/  # Game room
│   ├── components/       # React components
│   │   ├── CardView.tsx
│   │   ├── Hand.tsx
│   │   ├── Table.tsx
│   │   └── TrumpBadge.tsx
│   ├── game/            # Game engine
│   │   ├── engine.ts    # Core game logic
│   │   ├── engine.test.ts
│   │   └── validate.ts  # Zod schemas
│   ├── store/           # Zustand stores
│   │   └── gameStore.ts
│   └── i18n/            # Translations
│       ├── mn.json
│       └── en.json
├── server/              # Socket.IO server
│   ├── index.ts
│   └── socket.ts
└── prisma/
    └── schema.prisma    # Database schema
```

## Testing

Run tests:

```bash
npm test
```

## Deployment

### Database (Supabase)

1. Create a Supabase project
2. Copy the PostgreSQL connection string
3. Update `DATABASE_URL` in `.env`
4. Run migrations: `npx prisma migrate deploy`

### Application

**Option 1: Railway/Fly.io** (Recommended for Socket.IO)

```bash
npm run build
npm start
```

**Option 2: Vercel + Separate Socket.IO Server**

- Deploy Next.js app on Vercel
- Deploy Socket.IO server separately on Railway/Fly.io
- Update `NEXT_PUBLIC_WS_URL` to point to Socket.IO server

## Development

### Add shadcn/ui Components

```bash
npx shadcn@latest add button
npx shadcn@latest add card
```

### Database Changes

```bash
# Edit prisma/schema.prisma
npx prisma migrate dev --name your_migration_name
npx prisma generate
```

## License

MIT
