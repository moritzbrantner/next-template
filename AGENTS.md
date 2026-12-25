# Agent Instructions

`next-template` is a Next.js 16 App Router scaffold that other repositories are created from and later updated from. Prefer one obvious place per concern over fewer lines, and keep changes easy to take over downstream.

## Where things belong

- [ARCHITECTURE.md](./ARCHITECTURE.md): what each folder owns, the import rules and where tests go.
- [docs/template-boundaries.md](./docs/template-boundaries.md): foundation paths versus app-pack paths. Foundation code reaches `apps/**` only through `src/app-config/load-active-app.ts`.
- [docs/development.md](./docs/development.md): commands, services and ports.
- A domain in `src/domain/<name>` exposes `use-cases.ts` to pages and routes. Code used by one feature stays beside that feature.
- Locale keys must exist in every catalog of `messages/` and `apps/showcase/messages/`.

## Who owns a setting

| Setting                                       | Owner                                                 |
| --------------------------------------------- | ----------------------------------------------------- |
| Differs per deployment, or is a secret        | `src/config/env.ts`, documented in `.env.example`     |
| An operator changes it in the running app     | `src/site-config`                                     |
| A visitor chooses it for their browser        | `src/settings`                                        |
| Which app pack runs and which features it has | `app.config.ts` and `apps/<app>/manifest.ts`          |
| Repository metadata for scaffold tooling      | `app.manifest.ts`                                     |
| Local service ports and credentials           | `docker-compose.yml`, repeated in the `.env` examples |
| End-to-end test environment                   | `.env.e2e.example`                                    |

- App code reads environment variables through `getEnv()`, not `process.env`.
- A secret never gets a default that works in production; production must fail validation without it.
- What a role may do is decided in `src/domain/authorization`; whether a feature is available at all is decided in `src/foundation/features/access.ts`. Both must allow access.

## Generated files

Change the source and run the generator instead of editing these:

- `drizzle/`: `bun run db:generate`. Moving schema code must not produce a migration.
- `db-schema.json`: `bun run db:schema:generate`.
- `packages/*/dist/`: `bun run packages:build`. Root type checks and tests need these builds.
- `bun.lock` and `next-env.d.ts`: Bun and Next.js.

## Checks

- `bun run test` runs unit tests only. Add `bun run test:integration` for routes, auth and domain code; it needs no services, but its cold imports can time out on a busy machine.
- Pull request CI runs everything below. Before a push, run `bun run lint` and the focused tests of what you changed; leave Unlighthouse, Storybook and the end-to-end suite to CI. After a merge, `main` runs nothing again if the pull request passed on the same files.
- `bun run verify` is the full CI path and needs Docker.
- Run end-to-end tests with `bun run test:with-services`, which stops the containers it started. `bun run services:clean` deletes the local database volumes.
- Bun is not pinned: CI uses the latest stable version.
- There is no release script. See [docs/releasing-packages.md](./docs/releasing-packages.md).
