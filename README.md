# next-template

Next.js 16 App Router platform scaffold with localized routing, credential auth, account lifecycle flows, problem-report triage, MDX + Postgres content foundations, and an internal app-pack seam built around `AppManifest`.

This is suitable today as an internal/full-stack starter. Production SaaS use
requires the hardening checklist in
[docs/production-readiness.md](./docs/production-readiness.md), including SMTP,
object storage, backups, job worker deployment, admin recovery, and security
review.

## Stack

- Next.js 16 App Router + React 19
- Bun workspaces
- Drizzle ORM + PostgreSQL
- Storybook + Vitest + Playwright + Unlighthouse
- Tailwind CSS 4
- MDX with repo-managed content roots and DB-backed operational content
- English, German, French, and Spanish locale catalogs/content roots

## Repository layout

- `app.manifest.ts`: standalone repo/app metadata for scaffold tooling and cross-repo alignment
- `app/`: canonical Next.js App Router entrypoints, pages, and route handlers
- `apps/showcase/`: showcase app-pack manifest, content, messages, example pages, and contract tests
- `packages/app-pack/`: local package that defines the internal `AppManifest` seam
- `packages/app-pack-react/`: local React helpers for app-pack routing and rendering
- `src/`: domain, infrastructure, and foundation code used by the root app runtime
- `components/`: shared app-facing React components
- `docs/`: scaffold guidance for package, app-pack, and update-model contributors

## Local setup

```bash
cp .env.example .env
bun install
bun run dev
```

Replace the placeholder secrets in `.env` first. `bun run dev` needs Docker and starts its own ephemeral, seeded Postgres database. [docs/development.md](./docs/development.md) describes long-lived services, ports, the background worker and every check.

## Showcase examples

The active showcase app-pack registers example pages under `/examples/*` with short aliases such as `/forms`, `/communication`, `/chat`, `/uploads`, `/remocn`, and `/table`. The employee table demo uses the feature-gated `/api/examples/employees` route.

## Support reports

The public `/report-problem` form persists submissions in Postgres and returns a stable `PRB-*` reference ID. Admins can review and triage submissions under `/admin/problem-reports`.

## Seeded users

For development and tests only, from `src/testing/test-users.ts`:

- `superadmin@example.com` / `superadmin`
- `admin@example.com` / `admin`
- `manager@example.com` / `manager`
- `user@example.com` / `user`
- `alice@example.com` / `alice`
- `bob@example.com` / `bob`
- `casey@example.com` / `casey`
- `dana@example.com` / `dana`
- `private@example.com` / `private`
- `delete-account@example.com` / `DeleteAccount123`

## Further docs

- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [SCAFFOLD_ALIGNMENT.md](./SCAFFOLD_ALIGNMENT.md)
- [docs/development.md](./docs/development.md)
- [docs/platform-layout.md](./docs/platform-layout.md)
- [docs/template-boundaries.md](./docs/template-boundaries.md)
- [docs/adding-an-app-pack.md](./docs/adding-an-app-pack.md)
- [docs/production-readiness.md](./docs/production-readiness.md)
- [docs/updating-from-upstream.md](./docs/updating-from-upstream.md)
- [docs/releasing-packages.md](./docs/releasing-packages.md)
