# Development

## Setup

Install the latest stable Bun and Docker, then:

```bash
bun install
cp .env.example .env
```

Replace the placeholder secrets in `.env`. [`.env.example`](../.env.example) describes every variable the app reads; `src/config/env.ts` validates them at startup and names the variable that is wrong.

## Run the app

`bun run dev` needs only Docker: it starts an ephemeral Postgres container on port 55434 (`DEV_DB_PORT`), applies migrations, seeds the test users, regenerates `db-schema.json` and starts Next.js.

To keep data between runs, use the services from `docker-compose.yml`:

```bash
bun run services:up
bun run db:migrate
bun run db:schema:generate
bun run db:seed:test-users
bun run dev:app
```

Run `bun run jobs:work` in another shell to process queued email, announcement, analytics pruning and retention jobs. `services:down` stops the services; `services:clean` also deletes their data.

| Service      | Address                                            | Port variable                    |
| ------------ | -------------------------------------------------- | -------------------------------- |
| Postgres     | `127.0.0.1:55433`                                  | `POSTGRES_PORT`                  |
| Mailpit SMTP | `127.0.0.1:1025`                                   | fixed                            |
| Mailpit UI   | <http://127.0.0.1:8025>                            | fixed                            |
| Redis        | `127.0.0.1:6379`, used by `RATE_LIMIT_STORE=redis` | `REDIS_PORT`                     |
| RustFS (S3)  | `127.0.0.1:9000`, console on `9001`                | `S3_API_PORT`, `S3_CONSOLE_PORT` |

If you change a port in `.env`, change the URL that uses it as well.

The development server accepts requests for `localhost` and `127.0.0.1`. To open it from another device, add that hostname to `DEV_ALLOWED_ORIGINS`.

## Checks

| Command                                                   | What it covers                                                                          |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `bun run test`                                            | Unit tests                                                                              |
| `bun run test:integration`                                | Integration tests; no services needed                                                   |
| `bun run test:storybook`                                  | Storybook build and accessibility checks                                                |
| `bun run test:with-services`                              | Playwright tests, starting and stopping the services                                    |
| `bun run lint`                                            | Format check and ESLint; `format` writes the formatting                                 |
| `bun run typecheck`                                       | Package builds and TypeScript                                                           |
| `bun run db:check`                                        | Migrations match the schema                                                             |
| `bun run supply-chain`                                    | Critical advisories and package publication surface                                     |
| `bun run packages:lint` (`:typecheck`, `:build`, `:test`) | The two workspace packages                                                              |
| `bun run bench:unlighthouse`                              | Static export and score budgets for the public routes                                   |
| `bun run checks:nightly`                                  | Everything that needs neither services nor a production build, except integration tests |
| `bun run checks:beta`                                     | `checks:nightly` and integration tests                                                  |
| `bun run checks:main`                                     | `checks:beta`, database check, production build, Unlighthouse and Playwright            |
| `bun run verify`                                          | Repository hygiene report and `checks:main`                                             |

Playwright tests take their environment from `.env.example`, overridden by `.env.e2e.example`. `test:e2e:setup` and `test:e2e:teardown` run the database preparation on its own when you debug it.

## GitHub Pages

`bun run build:gh-pages` writes the static export of the public pages. It runs Unlighthouse for every locale and includes the localized `/unlighthouse` report pages. With `UNLIGHTHOUSE_REPORT_DIR` it takes a finished scan instead.

The Pages workflow starts when Validate has ended on `main`. It reuses Validate's scan of the same files, and scans again only if there is none.

## Before you commit

If `next-env.d.ts`, `db-schema.json`, Drizzle snapshots or `bun.lock` changed, make sure the change came from their generator. `bun run hygiene` reports untracked files, generated folders and the state of the branch.
