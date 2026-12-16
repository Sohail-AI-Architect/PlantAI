<div align="center">

<img src="public/icon.svg" alt="PlantAI logo" width="96" />

# PlantAI

**AI-powered plant identification and care assistant for real-world plant owners.**

Identify plants from photos, get structured care guidance, and save plants to a personal dashboard — built with a production-minded Next.js + Supabase architecture.

[Live App](https://strong-mochi-e3869f.netlify.app) · [Garden Guide Blog](https://plantai-garden-guide.blogspot.com/) · [Report an Issue](https://github.com/Sohail-AI-Architect/PlantAI/issues)

![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.3.0-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth_DB_Storage-3FCF8E?logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/tests-300_passing-22C55E)
![License](https://img.shields.io/badge/license-MIT-green)

</div>

---

## Live Demo

- **Product app:** https://strong-mochi-e3869f.netlify.app
- **Plant care blog:** https://plantai-garden-guide.blogspot.com/

## Screenshots

| Home | Identify | Sign In |
|---|---|---|
| ![PlantAI home page](docs/screenshots/home.png) | ![PlantAI identify page](docs/screenshots/identify.png) | ![PlantAI sign in page](docs/screenshots/auth.png) |

## Why PlantAI

Plant owners often know what a plant looks like but not what it needs. PlantAI combines plant identification, a curated care library, and a user dashboard into one practical web app.

It is built as a client-ready product foundation: typed APIs, validation, auth, rate limiting, safe environment handling, and a tested identification pipeline.

## Core Features

- **Plant identification flow** — upload or capture 1–3 photos and receive ranked species matches with confidence/service metadata.
- **Camera capture** — in-browser camera support with graceful fallback to file upload.
- **On-device image optimization** — large images are resized/re-encoded in the browser before upload for better performance.
- **Pl@ntNet-compatible provider pipeline** — mock provider by default; live Pl@ntNet provider is implemented behind explicit owner-gated env configuration.
- **Plant library** — curated houseplant catalog with species detail pages, care guidance, and attributed photography.
- **Authentication** — Supabase Google OAuth flow (PKCE + SSR cookies) with protected user areas.
- **Saved plants & dashboard** — signed-in users can save identification results and manage their plant workspace.
- **Security & reliability** — Zod validation, rate limiting, CSP/security headers, server-only secrets, and safe persistence controls.
- **SEO-ready** — metadata, sitemap, robots, Open Graph, JSON-LD, and responsive UI.

## Architecture

```text
User (browser)
  -> Next.js App Router UI (public/auth/user pages)
  -> /api/identify (Route Handler)
       1. Parse + validate request (Zod, file/type/size checks)
       2. Resolve user/session (Supabase SSR)
       3. Apply rate limit (hashed identity)
       4. Hash images + dedup cache lookup
       5. Provider identify (mock by default / live Pl@ntNet when explicitly enabled)
       6. Normalize species + confidence bands
       7. Resolve care summary from plant library
       8. Optional persistence (only when PLANTAI_PERSISTENCE_ENABLED=true)
       9. Return structured JSON + rate headers
  -> Supabase (Auth / Postgres / Storage)
```

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19, Tailwind CSS 4 |
| Language | TypeScript (strict) |
| Backend/Data | Next.js Route Handlers, Supabase (Postgres/Auth/Storage) |
| AI Integration | Pl@ntNet-compatible provider adapter (mock default, live provider implemented) |
| Validation | Zod |
| Testing | Vitest (300 passing tests) |
| Quality | ESLint, Prettier, TypeScript typecheck |
| Deployment | Netlify (live) |

## Local Development

### Prerequisites
- Node.js 20+ (Node 24 recommended)
- npm

### Setup

```bash
git clone https://github.com/Sohail-AI-Architect/PlantAI.git
cd PlantAI
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

The app runs in **mock identification mode** by default, so you can explore the UI and identification flow without live Pl@ntNet credentials.

## Environment Variables

Copy `.env.example` to `.env.local`. Never commit real secrets.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL for metadata/SEO |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (public) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key (public) |
| `SUPABASE_SECRET_KEY` | Server-only Supabase secret key |
| `PLANTNET_API_KEY` | Server-only Pl@ntNet API key (only used for live mode) |
| `PLANTNET_MODE` | `mock` (default) or `live` (requires valid key + explicit owner decision) |
| `PLANTAI_PERSISTENCE_ENABLED` | `false` by default; set `true` only when persistence is intentionally enabled |
| `IP_HASH_SALT` | Server-only salt for privacy-preserving rate-limit hashing |

## Quality Checks

```bash
npm run typecheck
npm test
npm run build
```

Verified locally during this upgrade: **typecheck passed**, **300/300 tests passed**, **production build passed**.

## Security & Safety Notes

- Supabase publishable keys are public-by-design; secret keys remain server-only.
- Live plant identification is **not** enabled by an API key alone. It requires `PLANTNET_MODE=live` and a valid server-only `PLANTNET_API_KEY`.
- Identification persistence is disabled by default and only runs when `PLANTAI_PERSISTENCE_ENABLED=true`.
- The API returns structured, user-safe errors and never exposes raw upstream secrets.
- Raw client IPs are not stored in plaintext for rate limiting (salted hash).

## Project Status

- Live deployment: **Active** (Netlify)
- Identification pipeline: **Working** (mock default)
- Live Pl@ntNet mode: **Implemented, owner-gated**
- Identification persistence: **Implemented, disabled by default**
- Tests: **300 passing (Vitest)**

## Roadmap

- Production owner verification for live Pl@ntNet activation
- Persistence rollout after owner-approved DB migration gate
- My Plants / reminders / richer account features
- Additional plant library species and content

## Author

**Sohail Nawaz** — AI Architect / Agentic AI Developer  
GitHub: https://github.com/Sohail-AI-Architect  
Portfolio: https://potfolio-ten-smoky.vercel.app/

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
