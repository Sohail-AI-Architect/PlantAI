# PlantAI — AI Plant Identification & Care Assistant

[![CI](https://github.com/Sohail-AI-Architect/PlantAI/actions/workflows/ci.yml/badge.svg)](https://github.com/Sohail-AI-Architect/PlantAI/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://strong-mochi-e3869f.netlify.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](./LICENSE)

PlantAI helps people identify plants from photos and get practical care guidance (watering, light, soil, fertilizer). Built with **Next.js + TypeScript + Supabase + Pl@ntNet integration**.

**Live demo:** https://strong-mochi-e3869f.netlify.app

## Try the demo

Try the demo flow with a plant photo you have permission to use. Compare the identification result with the care guidance and review the optional persistence settings.

[Open the demo](https://strong-mochi-e3869f.netlify.app) · [Inspect CI runs](https://github.com/Sohail-AI-Architect/PlantAI/actions)

## What It Solves

**Problem:** Plant owners struggle to identify plants and find trustworthy care instructions quickly.

**Solution:** PlantAI combines photo-based identification with a structured plant-care library and account features (save plants, reminders/dashboard flows) in a clean, mobile-friendly web app.

## Screenshots (Phase-2 UI)

| Home (Light) | Home (Dark) | Identify Flow |
|---|---|---|
| ![Home light](docs/screenshots/home-light.png) | ![Home dark](docs/screenshots/home-dark.png) | ![Identify page](docs/screenshots/identify.png) |

## Key Features

- **AI plant identification flow** (image upload/camera flow + provider abstraction; mock/live modes).
- **Plant care library** with practical guidance pages.
- **Auth & user area:** sign up/sign in/reset flows, saved plants, dashboard/account pages (Supabase).
- **Dark/Light theme toggle** (system preference + `localStorage` persistence).
- **Modern UX polish:** responsive layout, smooth micro-interactions/animations, and `prefers-reduced-motion` support.
- **Reliability/security:** server-side validation, rate-limiting controls, env-based config, no secrets in repo.

## Architecture

```mermaid
flowchart LR
  U[User] --> UI[Next.js App Router UI]
  UI --> API[/api/identify/]
  API --> VAL[Validation + Rate Limit + Image Checks]
  VAL --> PROVIDER[PlantNet Provider\nmock/live]
  PROVIDER --> NORM[Normalize Result]
  NORM --> DB[(Supabase\nread/persist rules)]
  UI --> AUTH[Supabase Auth]
  AUTH --> DB
  UI --> PAGES[Library / Saved Plants / Dashboard]
```

## Tech Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS 4
- **Backend/App:** Next.js Route Handlers + Server Actions
- **Data/Auth:** Supabase
- **AI/Identification:** Pl@ntNet provider integration (mock/live modes)
- **Testing/CI:** Vitest + GitHub Actions

<details>
<summary>Blank configuration checklist</summary>

Copy only the settings you need into local environment files. Keep credentials outside Git.

| Template | Variable | Local value |
| --- | --- | --- |
| [.env.example](.env.example) | `NEXT_PUBLIC_SITE_URL` | |
| [.env.example](.env.example) | `NEXT_PUBLIC_SUPABASE_URL` | |
| [.env.example](.env.example) | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | |
| [.env.example](.env.example) | `SUPABASE_SECRET_KEY` | |
| [.env.example](.env.example) | `PLANTNET_MODE` | |
| [.env.example](.env.example) | `PLANTNET_API_KEY` | |
| [.env.example](.env.example) | `PLANTAI_PERSISTENCE_ENABLED` | |
| [.env.example](.env.example) | `IP_HASH_SALT` | |

</details>

## Quick Start

```bash
npm install
cp .env.example .env.local
# fill required public Supabase vars (and PlantNet key for live mode)
npm run dev
```

## Environment Variables

See `.env.example` for placeholders. Common keys:
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `PLANTNET_API_KEY` (server-only, for live mode)
- `PLANTNET_MODE` (`mock` or `live`)

> Never commit real secrets. `.env.local` is ignored.

## Tests / Verification

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

CI runs typecheck, tests, and build (see `.github/workflows/ci.yml`).

## Security Notes

- Secrets stay in env vars; no secrets committed.
- Supabase keys are separated by public/server usage.
- Identify API includes validation and rate-limit controls.
- Auth/session handling uses server-side verification.

## License

MIT — see [LICENSE](./LICENSE).
