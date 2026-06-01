# UFC Fan Hub 🥊

The ultimate UFC companion — Fighter stats, live schedule with timezone conversion, spoiler-free news, and fight predictions.

## Features

- **⚔ Compare** — Head-to-head fighter stats with AI-powered matchup analysis (full UFC roster)
- **📅 Schedule** — Upcoming events with timezone converter, per-fight reminders
- **📰 News** — Live MMA news from multiple sources with AI summaries & spoiler-free mode
- **🎯 Picks** — Make fight predictions, track accuracy, leaderboard

## Quick Start

### 1. Clone & Install
```bash
git clone <your-repo>
cd ufc-fan-hub
npm install
```

### 2. Set up environment
```bash
cp .env.example .env.local
# Add your Anthropic API key to .env.local
```

Get your free API key at: https://console.anthropic.com

### 3. Run locally
```bash
npm run dev
# Open http://localhost:3000
```

## Deploy to Vercel (Free)

### Option A: Vercel CLI (fastest)
```bash
npm install -g vercel
vercel
# Follow the prompts — it auto-detects Next.js
```

Then in the Vercel dashboard:
1. Go to your project → Settings → Environment Variables
2. Add `ANTHROPIC_API_KEY` = your key
3. Redeploy

### Option B: GitHub + Vercel (recommended for ongoing updates)
1. Push this repo to GitHub
2. Go to https://vercel.com → New Project → Import your repo
3. Add environment variable: `ANTHROPIC_API_KEY`
4. Click Deploy ✓

Your site will be live at `https://your-project.vercel.app`

## Project Structure

```
ufc-fan-hub/
├── app/
│   ├── api/
│   │   ├── analyze/route.ts   # AI matchup analysis (streaming)
│   │   ├── news/route.ts      # Live MMA news + AI classification
│   │   └── roster/route.ts    # Fighter roster endpoint
│   ├── page.tsx               # Main app
│   └── layout.tsx
├── components/
│   ├── CompareTab.tsx         # Fighter comparison
│   ├── ScheduleTab.tsx        # Event schedule
│   ├── NewsTab.tsx            # News feed
│   └── PicksTab.tsx           # Fight picks
├── lib/
│   ├── roster.ts              # Full UFC roster data
│   └── events.ts              # Upcoming events data
└── types/index.ts
```

## Adding More Fighters / Events

Edit `lib/roster.ts` to add fighters or `lib/events.ts` for new events.
Stats follow the same structure — just copy an existing entry.

## Tech Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Anthropic Claude API** (streaming analysis + news classification)
- **Deployed on Vercel** (free tier)
