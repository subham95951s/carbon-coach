# Carbon Coach

Carbon Coach is a monorepo MVP that helps users understand, track, and reduce personal carbon footprint with transparent calculations and personalized recommendations.

## Architecture overview

- **apps/web**: React + TypeScript + Vite + Tailwind dashboard/client
- **apps/api**: Node.js + TypeScript + Express REST API
- **packages/shared**: shared DTOs/types and constants
- **Database**: PostgreSQL via Prisma ORM
- **Auth**: JWT email/password

## Monorepo tooling

- npm workspaces
- TypeScript across packages
- Vitest + Supertest (API unit/integration tests)
- Docker + docker-compose for local stack

## Environment variables

Copy examples:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

### `apps/api/.env`
- `PORT` (default 4000)
- `DATABASE_URL` (PostgreSQL connection string)
- `JWT_SECRET` (required)
- `JWT_EXPIRES_IN` (default `7d`)
- `CORS_ORIGIN` (default `http://localhost:5173`)

### `apps/web/.env`
- `VITE_API_URL` (default `http://localhost:4000`)

## Local development

### Option A: Docker Compose (single command)

```bash
cp .env.example .env
docker compose up --build
```

Services:
- API: http://localhost:4000
- Web: http://localhost:5173
- Postgres: localhost:5432

### Option B: Local node workflow

```bash
npm install
npm run prisma:generate -w apps/api
npm run prisma:migrate -w apps/api
npm run prisma:seed -w apps/api
npm run dev -w apps/api
npm run dev -w apps/web
```

## Testing

```bash
npm run test:api
```

Includes:
- calculator and recommendation unit tests
- basic API integration tests using supertest

## API endpoint summary

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /users/profile` (protected)
- `PUT /users/profile` (protected)
- `POST /baseline`
- `GET /baseline/current`
- `POST /activities`
- `GET /activities`
- `PUT /activities/:id`
- `DELETE /activities/:id`
- `GET /insights/aggregate?period=daily|weekly|monthly`
- `GET /insights/weekly-summary`
- `POST /recommendations/generate`
- `GET /recommendations`
- `POST /goals`
- `GET /goals/current`

## Notes and trade-offs

- Emission factors are versioned and seeded with transparent assumptions.
- Recommendation engine is deterministic, rules-based for MVP speed and explainability.
- Weekly summary is generated on-demand via endpoint (can be moved to scheduled jobs later).
- Privacy-conscious defaults: no external tracking integrations enabled by default.
