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
- **OCR**: Tesseract.js (client-side screenshot text extraction)
- **PDF Export**: jsPDF (dark-themed PDF reports)
- **Charts**: Recharts (bar charts, pie charts)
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
│           │   ├── Home.tsx       # Main scan page (URL, Message, Screenshot OCR)
│           │   ├── Dashboard.tsx  # Stats + history + live feed
│           │   ├── ScamTrends.tsx # Trending scams, charts, regional hotspots
│           │   └── LearnSafe.tsx  # Educational module (8 scam types)
│           └── components/
│               ├── Layout.tsx        # Nav + footer + theme toggle (SyphusLabs branding)
│               ├── ThemeProvider.tsx  # Dark/light mode context + localStorage persistence
│               └── Gauge.tsx         # Risk/trust score gauge
├── lib/
│   ├── api-spec/openapi.yaml  # OpenAPI 3.1 specification
│   ├── api-client-react/      # Generated React Query hooks
│   ├── api-zod/               # Generated Zod validation schemas
│   └── db/                    # Drizzle ORM schema + connection
│       └── src/schema/scans.ts   # Scans table definition
└── package.json
```

## Features

### Core Scanning
- URL analysis (suspicious TLDs, brand impersonation, domain entropy)
- Message analysis (20+ weighted pattern groups for phishing, banking, KYC, job, delivery, lottery scams)
- Screenshot OCR (Tesseract.js — upload image, extract text, analyze)
- Suspicious phrase highlighting with category badges in results
- Demo scam button for quick testing

### Privacy Mode
- Toggle on scan page (Eye/EyeOff icon)
- When enabled, backend skips DB insert (`privateMode` flag in API request)
- localStorage scan history also skipped
- Privacy statement displayed: "Your scans are not stored or shared"

### Export & Reporting
- Copy report to clipboard
- Export as .txt file
- Export as dark-themed PDF (jsPDF)
- Share warning (Web Share API with clipboard fallback) — warn others about threats
- Report to cybercrime portal (cybercrime.gov.in) dialog

### UX Enhancements
- Paste from clipboard button (one-click paste for URLs/messages)
- Live stats ticker on home page (total scans and threats blocked)
- Threat category breakdown visualization (animated colored bars in scan results)
- Minimum scan animation time (3.6s) so loading feels thorough and credible
- OCR: eng+hin languages, PSM mode 6, text cleaning for better screenshot analysis

### Scam Trends Dashboard (/trends)
- Quick stat cards (Active Threats, Monthly Change, States Affected, Blocked Today)
- Trending scam types with report counts and change percentages
- Monthly reports bar chart (Recharts)
- Category breakdown pie chart
- Region-wise hotspots with severity levels
- Emerging scam patterns section

### Learn & Stay Safe (/learn)
- 8 scam types: Phishing, Banking/KYC, Delivery, Job, OTP, QR Code, Romance, Lottery
- Animated accordion UI for each topic
- Three sections per topic: How It Works, Warning Signs, How to Stay Safe
- Cybercrime reporting information (helpline 1930)

### Dark/Light Mode
- Toggle button in navbar (Sun/Moon icons with animated transitions)
- Persisted in localStorage (`dk-theme` key)
- Defaults to dark mode
- CSS custom properties for all theme-aware colors (glass cards, blur bars, borders)
- Recharts tooltips dynamically styled per theme
- Smooth 0.3s transition on background/text color changes
- Theme-aware glass-card, ios-blur-bar, and glow effects via CSS variables

### PWA
- manifest.json — app name, icons, standalone display
- sw.js — service worker with network-first strategy (cache v3), offline API fallback
- Install popup auto-appears after 3s (iOS/Android aware)
- Install button in navbar (uses beforeinstallprompt)
- Dismissal stored in sessionStorage

## How to Update API Keys

All API keys are stored as environment variables (Secrets tab). The app reads them at runtime:

- `GOOGLE_SAFE_BROWSING_API_KEY` — Google Safe Browsing threat intelligence
- `HUGGINGFACE_API_KEY` — AI message classification

Both are **optional**. The app works with its built-in heuristic detection engine without any API keys.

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
- 35+ weighted pattern groups
- Urgency, fear tactics, credential requests, financial pressure
- Job scam, delivery scam, banking, KYC, lottery detection
- APK/malware file detection, RTO/government impersonation
- Legal threats, fake fines/penalties, fake evidence claims
- Utility scams, customs scams, investment/trading scams
- Grammar quality scoring (broken English detection)
- Category classification from pattern weights

### AI Layer
- Hugging Face zero-shot classification (facebook/bart-large-mnli)
- Endpoint: router.huggingface.co (new API)
- Classifies into: phishing, fake banking, job scam, delivery scam, lottery scam, government impersonation, malware threat, financial fraud, identity theft, safe

### Threat Intelligence
- Google Safe Browsing API integration
- Graceful fallback on failure

### Final Scoring
- Combined heuristic + pattern + AI + threat intelligence scores
- Capped at 0-100 range
- Threat levels: safe / suspicious / scam / phishing / critical

## Branding

- Company: SyphusLabs
- Developer: Vatsal Nath
- No mention of Replit or any AI tools anywhere in the UI
- Footer: "Made by SyphusLabs | Developer: Vatsal Nath"
- No voice input feature (removed per user request)

## Running

- `pnpm --filter @workspace/api-server run dev` — API server
- `pnpm --filter @workspace/digikavach run dev` — Frontend dev server
- `pnpm --filter @workspace/db run push` — Push DB schema

## Database

Table: `scans` — stores all scan results with full analysis data including risk scores, red flags, pipeline steps, reasoning tree, and scam simulation. Private mode scans are NOT stored in the database.
