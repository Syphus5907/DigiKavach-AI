# DigiKavach AI — Intelligent Digital Armor Against Cyber Threats

## Overview

DigiKavach AI is a production-quality cybersecurity platform by **SyphusLabs** (Developer: Vatsal Nath) that detects phishing links, scam messages, fake login pages, and malicious content using a hybrid AI + heuristic detection system.

**PWA-enabled** — installable on mobile, tablet, and desktop.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Frontend**: React + Vite + Tailwind CSS + Framer Motion
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle for API), Vite (frontend)

## Structure

```text
/
├── config.js                  # CENTRAL CONFIG — API keys read from env vars
├── config.example.js          # Example config with instructions
├── artifacts/
│   ├── api-server/            # Express API server
│   │   └── src/
│   │       ├── lib/
│   │       │   ├── detector.ts    # CORE: Hybrid threat detection engine
│   │       │   └── logger.ts
│   │       └── routes/
│   │           ├── scan.ts        # /api/scan, /api/history, /api/stats, /api/feed
│   │           └── health.ts      # /api/healthz
│   └── digikavach/            # React + Vite frontend (PWA)
│       ├── public/
│       │   ├── manifest.json  # PWA manifest
│       │   ├── sw.js          # Service worker
│       │   └── favicon.svg    # Shield icon
│       └── src/
│           ├── pages/
│           │   ├── Home.tsx       # Main scan page
│           │   └── Dashboard.tsx  # Stats + history + live feed
│           └── components/
│               ├── Layout.tsx     # Nav + footer (SyphusLabs branding)
│               └── Gauge.tsx      # Risk/trust score gauge
├── lib/
│   ├── api-spec/openapi.yaml  # OpenAPI 3.1 specification
│   ├── api-client-react/      # Generated React Query hooks
│   ├── api-zod/               # Generated Zod validation schemas
│   └── db/                    # Drizzle ORM schema + connection
│       └── src/schema/scans.ts   # Scans table definition
└── package.json
```

## How to Update API Keys

All API keys are stored as environment variables (Secrets tab). The app reads them at runtime:

- `GOOGLE_SAFE_BROWSING_API_KEY` — Google Safe Browsing threat intelligence
- `HUGGINGFACE_API_KEY` — AI message classification

Both are **optional**. The app works with its built-in heuristic detection engine without any API keys.

The `config.js` at the root documents these keys and `config.example.js` has setup instructions.

## Detection Logic

Located in: `artifacts/api-server/src/lib/detector.ts`

### URL Analysis
- Trusted domain whitelist (google.com always SAFE)
- Suspicious TLD detection (.tk, .xyz, etc.)
- HTTPS validation
- Subdomain count analysis
- Domain entropy (randomness detection)
- Suspicious path keywords
- Brand impersonation detection

### Message Analysis
- 20+ weighted pattern groups
- Urgency, fear tactics, credential requests, financial pressure
- Job scam, delivery scam, banking, KYC, lottery detection
- Category classification from pattern weights

### AI Layer
- Hugging Face zero-shot classification (facebook/bart-large-mnli)
- Classifies into: phishing, fake banking, job scam, delivery scam, lottery scam, safe

### Threat Intelligence
- Google Safe Browsing API integration
- Graceful fallback on failure

### Final Scoring
- Combined heuristic + pattern + AI + threat intelligence scores
- Capped at 0-100 range
- Threat levels: safe / suspicious / scam / phishing / critical

## PWA

- `manifest.json` — app name, icons, standalone display
- `sw.js` — service worker with cache-first strategy, offline API fallback
- Install button in navbar (uses `beforeinstallprompt`)
- Works on mobile, tablet, desktop

## Branding

- Company: SyphusLabs
- Developer: Vatsal Nath
- No mention of Replit or any AI tools anywhere in the UI
- Footer: "Made by SyphusLabs | Developer: Vatsal Nath"

## Running

- `pnpm --filter @workspace/api-server run dev` — API server
- `pnpm --filter @workspace/digikavach run dev` — Frontend dev server
- `pnpm --filter @workspace/db run push` — Push DB schema

## Database

Table: `scans` — stores all scan results with full analysis data including risk scores, red flags, pipeline steps, reasoning tree, and scam simulation.
