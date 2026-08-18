# Itadakimasu

Itadakimasu is a recipe-focused AI app that turns user uploads into personalized recipe suggestions. Users can sign in, upload food or ingredient images, and receive structured recipe results backed by Gemini AI, stored in the database and exposed across a Next.js web app and a TypeScript API.

The project is organized as a monorepo with three main runtime apps:

- a Next.js frontend in `apps/web`
- an Express API in `apps/api`
- a background worker in `apps/worker`
- shared database and schema packages under `packages/db` and `packages/types`

## Product overview

The product flow is centered around a simple experience:

1. A user signs up or logs in.
2. They upload an image or ingredient set.
3. The app processes the content with AI.
4. A recipe is generated, stored, and made available for viewing.
5. Users can browse saved recipe history and public recipe pages.

The app also includes auth, rate limiting, Redis-backed job orchestration, and S3 object storage for uploads.

## Tech stack

- Bun + TypeScript monorepo
- Next.js 15 for the web frontend
- Express + Better Auth for the API
- Drizzle ORM with Postgres
- Redis for background job coordination
- AWS S3 for uploaded media
- Google Gemini API for recipe generation
- Turbo for workspace orchestration

## Repository structure

```text
.
├── apps/
│   ├── api/                 # Express API server
│   │   ├── src/
│   │   └── package.json
│   ├── web/                 # Next.js frontend
│   │   ├── app/
│   │   ├── src/
│   │   └── package.json
│   └── worker/              # Background processing worker
│       ├── src/
│       └── package.json
├── packages/
│   ├── db/                  # Drizzle database schema + config
│   └── types/               # Shared types
├── CLAUDE.md
├── PRD.md
├── package.json
├── tsconfig.json
├── turbo.json
├── README.md
└── .gitignore
```

## Apps

### Web app

The frontend lives in `apps/web` and ships a Next.js app with auth pages, recipe history, and recipe display views. It uses the shared API and Better Auth integration.

Common commands:

```bash
cd apps/web
bun install
bun run dev
```

### API

The API in `apps/api` handles authentication, uploads, recipe endpoints, and public recipe routes. It validates environment config on startup and mounts auth and route handlers centrally.

Common commands:

```bash
cd apps/api
bun install
bun run dev
```

### Worker

The worker in `apps/worker` performs long-running AI and processing jobs, including work related to recipe generation and media processing. It connects to Redis, S3, and Gemini.

Common commands:

```bash
cd apps/worker
bun install
bun run dev
```

## Environment variables

This project expects environment variables to be present in each runtime environment. The code validates them on startup.

### Root / workspace-level setup

Use a local `.env` file or set the variables in your shell before running services. The repo uses Bun and respects `.env` files automatically.

### API and worker

Required variables:

```bash
DATABASE_URL=postgresql://user:password@host:5432/itadakimasu
REDIS_URL=redis://localhost:6379
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
S3_BUCKET_NAME=your-bucket
GEMINI_API_KEY=...
BETTER_AUTH_SECRET=super-secret-key
BETTER_AUTH_URL=http://localhost:3001
NODE_ENV=development
PORT=3001
```

### Web app

```bash
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Notes:

- `BETTER_AUTH_URL` should be the public base URL of the API server.
- `NEXT_PUBLIC_API_URL` should match the API origin the frontend calls.
- `DATABASE_URL` is used by Drizzle and is required for the DB package.

## Local development

From the repo root:

```bash
bun install
bun run dev
```

That starts the monorepo workspaces via Turbo. If you want to run one app at a time, use the service-specific commands above.

## Database

The project uses PostgreSQL with Drizzle.

Generate or update schema artifacts with:

```bash
bun run db:generate
bun run db:migrate
```

The schema is defined under `packages/db/src/schema` and is re-exported from `packages/db/src/index.ts`.

## Auth and security

The API uses Better Auth, mounted at `/api/auth/*`, and protects routes with rate limiting and security headers.

Important middleware includes:

- CORS configuration
- Helmet security headers
- request ID tracking
- global rate limiting
- auth-specific limiter
- centralized error handling

## API surface

The API exposes routes such as:

- `/api/auth/*` for authentication
- `/api/upload` for upload handling
- `/api/recipes` for recipe data
- `/api/r` for public recipe access
- `/api/substitute` for related substitution flows

Routes are mounted in `apps/api/src/index.ts` and implemented under `apps/api/src/routes`.

## Production notes

This project is designed for a cloud-style deployment with:

- Postgres for durable state
- Redis for queue coordination
- S3 for media storage
- a public web origin for the frontend
- an API origin for auth and backend request handling

For production, ensure your environment variables, storage buckets, and auth URLs are set to their production values and that the `NODE_ENV` is set appropriately.

## Contributing

1. Install Bun dependencies.
2. Run the app in development mode.
3. Make changes in the relevant workspace.
4. Run linting where appropriate.

Useful root commands:

```bash
bun run build
bun run lint
```

## License

This project does not currently declare a license in the repository. Check with the project owner before using it in production or redistributing it externally.
