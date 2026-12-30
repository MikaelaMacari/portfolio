# Portfolio

Mihaela Macari — frontend developer portfolio, built as a Turborepo monorepo.

> 🚧 Actively in development.

## Stack

- **Turborepo** + **pnpm** workspaces (pnpm catalog for shared versions)
- **Next.js 16** (App Router) — `apps/web`, the portfolio site
- **Angular 22** — `apps/region-hub-web`, the Region Intelligence Platform UI
- **Laravel 13** (PHP, Pest, Pint) — `apps/region-hub-api`, the platform API
- **Tailwind CSS v4** driven by shared design tokens
- **TypeScript 6.0**, **ESLint 9** (flat config), **Prettier**

## Layout

```
apps/
  web/                  Next.js 16 portfolio site
  region-hub-web/       Angular app, served under /region-intelligence
  region-hub-api/       API, served under /region-intelligence/api
packages/
  typescript-config/    @repo/typescript-config — base / nextjs / react-library / angular presets
  eslint-config/        @repo/eslint-config — flat-config presets (base / next / react-internal)
  tokens/               @repo/tokens — design tokens: Tailwind v4 theme as CSS vars, fonts
  types/                @repo/types — shared domain + API contract types
```

## Getting started

Requires Node, pnpm, PHP 8.4+, Composer and PostgreSQL. Create the databases
`region_hub` and `region_hub_test`, and set `DB_PASSWORD` in
`apps/region-hub-api/.env` before migrating.

```bash
pnpm install
cd apps/region-hub-api
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan countries:import
php artisan countries:import-descriptions
cd ../..
pnpm dev          # runs all apps
```

With the API running, its documentation is at `http://localhost:3001/docs/api` (local environment only). After changing an API response, regenerate the TypeScript types in `packages/types`:

```bash
pnpm generate:types
```

| App              | Local URL                                  |
| ---------------- | ------------------------------------------ |
| `web`            | http://localhost:3000                      |
| `region-hub-web` | http://localhost:4200/region-intelligence/ |
| `region-hub-api` | http://localhost:3001/api                  |

The portfolio proxies `/region-intelligence` to the Angular app and
`/region-intelligence/api` and `/region-intelligence/media` to the API. To override the targets, set
`REGION_INTELLIGENCE_WEB_URL` and `REGION_INTELLIGENCE_API_URL` in
`apps/web/.env.local` or in the host's settings. `.env.example` lists them.

### Country flags and maps

The API serves the files in `apps/region-hub-api/public/media`, which are kept in
the repository. Rebuild them after the country list changes:

```bash
pnpm --filter ./apps/region-hub-api media:build
```

Maps are drawn from [Natural Earth](https://www.naturalearthdata.com) boundaries
(public domain) and flags come from [flagcdn.com](https://flagcdn.com). To serve
the files from another address, set `MEDIA_URL` for the API.

## Scripts (run from the repo root)

| Command           | Description                           |
| ----------------- | ------------------------------------- |
| `pnpm dev`        | Run all apps in dev mode              |
| `pnpm build`      | Build everything through Turborepo    |
| `pnpm lint`       | ESLint, plus Pint and Larastan (PHP)  |
| `pnpm type-check` | `tsc --noEmit` across the TS packages |
| `pnpm test`       | Run package test suites               |
| `pnpm format`     | Prettier write                        |
