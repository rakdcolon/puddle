# Puddle

[Play today's puzzle](https://solvepuddle.com/) or [browse the archive](https://solvepuddle.com/#archive).
Each day brings a new problem at midnight in New York. Work through logic,
numbers and wordplay with hints, interactive boards and worked solutions.

See [Support](SUPPORT.md) for questions and bug reports or
[Security](SECURITY.md) to report a vulnerability privately.

## Tech stack

- **Frontend/backend:** Next.js (App Router) + Tailwind CSS
- **Auth:** Supabase Auth (Google + Discord OAuth, account merge by verified email)
- **Database:** Supabase (Postgres)
- **Hosting:** Vercel
- **Discord:** embedded Activity + rich presence (see [app/docs/DISCORD_INTEGRATION.md](app/docs/DISCORD_INTEGRATION.md))

## Running locally

Use the Node.js version pinned in [`.node-version`](.node-version) and start
Docker Desktop with Linux containers. Run these commands from the repository root.

```bash
cd app
npm ci
npm run db:start
npm run db:env
npm run dev
```

Open `http://localhost:3000`. The first `db:env` run writes local Supabase
credentials to the ignored `app/.env.local`. It refuses to overwrite an existing
file. Stop the dev server and run `npm run db:stop` in `app/` when finished.

For a quick check without Docker, run `npm ci` and `npm test` in `app/`.
The [testing guide](docs/TESTING.md) covers the full database and browser suites.

## Development workflow

Use a short-lived branch and open a pull request against `main`.

- **[CONTRIBUTING.md](CONTRIBUTING.md)** — branch → PR → squash-merge loop, branch naming, Conventional Commits, local checks, the migration rule.
- **[docs/ENVIRONMENTS.md](docs/ENVIRONMENTS.md)** — local development / hosted QA / production, and how Vercel + Supabase map to each.
- **[docs/RELEASING.md](docs/RELEASING.md)** — SemVer, cutting releases, hotfixes, and writing patch notes.
- **[CHANGELOG.md](CHANGELOG.md)** — release history. Add user-facing changes under `[Unreleased]`.

CI checks types, test coverage, database integration and dependency advisories.
It also builds the app and runs desktop and mobile browser tests. Vercel previews
must use the separate QA database.

## Where puzzles live

**Daily and archive** use [monthly packs](app/src/lib/daily/content/) registered
in the [catalog](app/src/lib/daily/catalog.ts). Follow the
[editorial guide](docs/EDITORIAL.md) to check dates, hints, answers and boards.
Prepare each pack privately and get approval before pushing it. Future dates
stay locked in the app, but a public commit exposes the files immediately.

**Classic** syncs [individual JSON files](puzzles/) to Supabase. See the
[template](puzzles/template.json) and the [local agent guide](docs/LOCAL_AGENT.md)
for drafting and review. To import one Classic puzzle into your local database,
run the following from the repository root.

```bash
cd app
npm run import-puzzle -- ../puzzles/your-puzzle.json
```

The importer updates an existing puzzle by `date_active`. Keep that date when
correcting wording so the puzzle keeps its ID. The volume is the year's last
two digits and the issue number is the day of the year.

## Project layout

```
app/                  Next.js application
  src/
    app/              Routes (App Router)
    components/       Shared UI components
    lib/
      daily/          Daily catalog, content and page shell
      db/             Supabase query helpers
      supabase/       Client/server Supabase instances
      utils/          Dates, XP math
    types/            Shared TypeScript types
  scripts/            CLI utilities (import-puzzle)
  supabase/
    migrations/       SQL schema and seed

puzzles/              Classic puzzle JSON files
```

## Database schema

Core tables: `users`, `puzzles`, `solves`, `user_settings`, `submissions`, `anon_solves`. The schema is built up by the ordered SQL files in `app/supabase/migrations/` (starting at `001_schema.sql`), applied by hand in the Supabase SQL editor — see [docs/ENVIRONMENTS.md](docs/ENVIRONMENTS.md).
