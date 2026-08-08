# LLM Response Analytics Dashboard

A B2B SaaS analytics platform for tracking **Generative Engine Optimization (GEO)** —
how often AI engines (ChatGPT, Claude, Perplexity, Gemini) mention a brand, the
sentiment of those mentions, and the brand's **share of voice** against competitors.

The dashboard tracks one brand at a time (selectable from a header dropdown) against
its competitors, across 4 LLM engines, with daily-granularity trend data going back
up to 6 months.

## Features

- **KPI cards** — total AI mentions with month-over-month trend, average sentiment
  (-1.00 to 1.00, color-coded), and share of voice vs. tracked competitors.
- **Mentions by engine** — a multi-series area chart showing daily mention volume
  per AI engine (GPT-4o, Claude 3.5, Perplexity, Gemini).
- **Sentiment breakdown** — a donut chart bucketing mentions into
  Positive / Neutral / Negative.
- **Recent AI responses** — a searchable, paginated table of the raw snippets where
  the brand was mentioned, with the originating prompt, engine, date, and a
  sentiment badge.
- **Brand + timeframe filters** — a header brand selector and date-range picker
  (7d / 30d / 90d / 180d) drive every widget on the page.
- Seeded with realistic synthetic data out of the box — no manual data entry needed
  to see the dashboard populated.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Recharts, Lucide Icons, TanStack React Query |
| Backend | FastAPI, Pydantic v2, SQLAlchemy 2.0 (async ORM), asyncpg, Alembic |
| Database | PostgreSQL 16 |
| Infra | Docker Compose (dev-mode: hot-reload on both frontend and backend via bind mounts) |

## Architecture

```
┌──────────────┐      HTTP (JSON)      ┌──────────────┐      asyncpg       ┌──────────────┐
│   Next.js     │ ───────────────────▶ │   FastAPI     │ ─────────────────▶ │  PostgreSQL   │
│  (port 3000)  │ ◀─────────────────── │  (port 8000)  │ ◀───────────────── │  (port 5432)  │
└──────────────┘                       └──────────────┘                     └──────────────┘
  React Query          repository pattern:                                  brands
  fetches from         routes → repositories → SQLAlchemy                   llm_engines
  lib/api.ts           (backend/app/repositories/)                          prompts
                                                                             llm_responses
```

- **Repository pattern**: route handlers in `backend/app/api/v1/` never touch
  SQLAlchemy directly — they call into `backend/app/repositories/`, which holds all
  async queries and returns Pydantic-shaped data.
- **Frontend state**: brand and timeframe selection live in a small React Context
  (`frontend/context/FiltersContext.tsx`); every chart/table re-fetches via React
  Query whenever either changes.

## Quickstart

```bash
cp .env.example .env
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000 (interactive docs at http://localhost:8000/docs)
- Postgres: localhost:5432 (user/password/db from `.env`, defaults `postgres` / `postgres` / `geo_dashboard`)

Once the containers are healthy, apply migrations and seed the database:

```bash
docker compose exec api alembic upgrade head
docker compose exec api python seed.py
```

`seed.py` populates:

- **3 brands**: Northwind CRM (the tracked brand — `target_brand_id` in every
  seeded response) plus Salesforce and HubSpot as competitors, all in the
  "CRM / Sales Software" industry.
- **4 LLM engines**: GPT-4o, Claude 3.5, Perplexity, Gemini — each with its own
  daily-query-volume and mention-rate profile, so the "mentions by engine" chart
  has realistic variation.
- **18 prompts** across 4 categories (comparison, recommendation,
  feature-question, pricing).
- **~2,000+ `llm_responses` rows** spanning the last 180 days, with
  gaussian-distributed sentiment (mildly positive skew), JSONB
  `competitor_mentions` co-occurrence, and sentiment-driven snippet text.

The script is idempotent — it truncates existing rows before reseeding, so it's
safe to re-run.

### Local development without Docker

Each side can also run natively if you have Node 20+ and Python 3.12+ installed
locally, pointed at a Postgres instance via `DATABASE_URL`:

```bash
# backend
cd backend
pip install -r requirements.txt
alembic upgrade head
python seed.py
uvicorn app.main:app --reload

# frontend (separate terminal)
cd frontend
npm install
npm run dev
```

## Environment variables

Set in `.env` (see `.env.example`):

| Variable | Used by | Default | Purpose |
|---|---|---|---|
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | `db` | `postgres` / `postgres` / `geo_dashboard` | Postgres container credentials |
| `DATABASE_URL` | `api` (local dev only — compose derives it from the Postgres vars above) | `postgresql+asyncpg://postgres:postgres@localhost:5432/geo_dashboard` | SQLAlchemy async connection string |
| `NEXT_PUBLIC_API_URL` | `web` | `http://localhost:8000` | Base URL the frontend calls for the API |

## Database schema

| Table | Key columns |
|---|---|
| `brands` | `id`, `name`, `industry`, `created_at` |
| `llm_engines` | `id`, `engine_name`, `created_at` |
| `prompts` | `id`, `query_text`, `category`, `created_at` |
| `llm_responses` | `id`, `timestamp`, `engine_id` (FK), `prompt_id` (FK), `target_brand_id` (FK), `mentioned` (bool), `sentiment_score` (float, -1..1), `position_in_text` (int), `competitor_mentions` (JSONB), `raw_response_snippet` (text) |

`llm_responses` is the core fact table — one row per (prompt, engine, timestamp)
query against a target brand. All FKs cascade on delete. Schema changes are
tracked via Alembic migrations in `backend/migrations/`.

## API reference

All endpoints are under `/api/v1` and return JSON. Interactive docs (Swagger UI)
are always available at `/docs` while the API is running.

| Method & path | Query params | Returns |
|---|---|---|
| `GET /api/v1/brands` | — | List of tracked brands (id, name, industry) |
| `GET /api/v1/metrics/overview` | `brand_id`, `timeframe` (e.g. `30d`) | Total mentions, MoM % change, average sentiment, share of voice % |
| `GET /api/v1/metrics/mentions-over-time` | `brand_id`, `timeframe` | Daily mention counts split by `engine_name` |
| `GET /api/v1/metrics/sentiment-distribution` | `brand_id`, `timeframe` | Positive / Neutral / Negative bucket counts |
| `GET /api/v1/responses/recent` | `brand_id`, `limit`, `offset`, `search` (optional) | Paginated list of mentioned responses, joined with prompt text + engine name |
| `GET /health` | — | Liveness check |

All query logic lives in `backend/app/repositories/` (`metrics_repository.py`,
`responses_repository.py`); routes in `backend/app/api/v1/` just call the
repository and return the Pydantic model.

## Project layout

```
backend/
├── app/
│   ├── main.py                 # FastAPI app, CORS, router mounting
│   ├── core/
│   │   ├── config.py           # Pydantic settings (DATABASE_URL, CORS origins)
│   │   ├── db.py                # async engine/session factory, declarative Base
│   │   └── timeframe.py         # parses `?timeframe=30d` query params
│   ├── models/                  # SQLAlchemy 2.0 async models (Brand, LlmEngine, Prompt, LlmResponse)
│   ├── schemas/                 # Pydantic request/response schemas
│   ├── repositories/            # All async DB queries (repository pattern)
│   └── api/v1/                  # Route handlers (brands, metrics, responses)
├── migrations/                  # Alembic async migration environment
├── seed.py                      # Synthetic data seeder (see Quickstart above)
├── requirements.txt
└── Dockerfile

frontend/
├── app/
│   ├── layout.tsx               # Root layout: sidebar + header shell
│   ├── page.tsx                 # Dashboard (KPIs, charts, table)
│   ├── providers.tsx            # React Query provider + FiltersProvider
│   ├── prompts/ | competitors/ | settings/   # Stub nav pages
│   └── globals.css              # Design tokens (light/dark, categorical/status colors)
├── components/
│   ├── layout/                  # Sidebar, Header (brand + timeframe selectors)
│   └── dashboard/                # KpiCard, MentionsOverTimeChart, SentimentDonutChart, RecentResponsesTable
├── context/FiltersContext.tsx    # Shared brand_id / timeframe state
├── lib/api.ts                    # Typed fetch wrappers for the backend API
├── types/api.ts                  # TypeScript types mirroring the Pydantic schemas
└── Dockerfile

docker-compose.yml                # db / api / web services (dev-mode, hot-reload)
```

## Design system notes

Chart colors, chart chrome, and status badges follow a fixed-order categorical
palette with color validated for colorblind-safety (see `frontend/app/globals.css`
for the token definitions): each LLM engine has a permanent color slot (never
reassigned when filters change), sentiment badges use reserved status colors
(good/neutral/critical) distinct from the categorical series, and every chart
declares both light and dark token sets.

## Roadmap / not yet implemented

`/prompts`, `/competitors`, and `/settings` are currently stub pages reachable
from the sidebar (so navigation never 404s) but don't yet have functionality —
prompt library management, competitor head-to-head comparisons, and account
settings are natural next steps.
