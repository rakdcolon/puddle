# Contributing to Puddle

Puddle uses a **trunk-based** workflow: `main` is always deployable and is the
single source of truth. All changes land through short-lived branches and pull
requests. Nothing is committed directly to `main`.

## The loop

1. **Branch off `main`.** Keep branches small and focused — one logical change
   per branch/PR.
   ```bash
   git switch main && git pull
   git switch -c feat/streak-freeze
   ```
2. **Make the change.** Update the changelog for user-facing changes and run
   the [local checks](#local-checks).
3. **Open a pull request into `main`.** CI runs every testing-pyramid layer, and Vercel
   posts a **preview deployment** — this is your QA environment for the
   change (see [docs/ENVIRONMENTS.md](docs/ENVIRONMENTS.md)).
4. **Verify on the preview URL.** Confirm the change works and nothing obvious
   broke before merging.
5. **Squash-merge into `main`.** The merge auto-deploys to production via Vercel.

## Branch naming

Prefix by intent so history reads well:

| Prefix | For |
|--------|-----|
| `feat/` | New functionality |
| `fix/` | Bug fixes |
| `hotfix/` | Urgent production fix (fast-tracked, patch release) |
| `chore/` | Tooling, deps, config |
| `docs/` | Documentation only |
| `refactor/` | Internal change, no behavior change |

## Commits & PRs

Use [Conventional Commits](https://www.conventionalcommits.org/) for commit and
PR titles — they map directly onto the changelog and version bump:

- `feat: …` → **Added/Changed**, bumps **minor**
- `fix: …` → **Fixed**, bumps **patch**
- `feat!:` or a `BREAKING CHANGE:` footer → bumps **major**

We **squash-merge**, so the PR title becomes the commit on `main`. Keep it a
clean Conventional Commit.

## Local checks

Follow the [local setup](README.md#running-locally) through `npm run db:env`
and keep the local database running. Start these checks from the repository root.

```bash
cd app
npm run typecheck
npm run test:coverage
npm run test:agent
npm audit --audit-level=high
npm run check:env
npm run test:live
npm run build
npx playwright install chromium
npm run test:e2e
```

The [testing guide](docs/TESTING.md) covers database setup, browser reports
and the required CI `quality-gate`. Dev uses local Supabase and QA uses its own
hosted project. Never use production credentials for development or write-capable tests.

## Changelog

Every user-facing PR adds a bullet under `## [Unreleased]` in
[CHANGELOG.md](CHANGELOG.md), under the right heading (`Added`, `Changed`,
`Fixed`, `Removed`). Internal-only changes (chore/refactor/docs) can skip it.
Entries are bundled into the next release — see [docs/RELEASING.md](docs/RELEASING.md).

## Database migrations

Migrations live in `app/supabase/migrations/*.sql` and are **applied by hand
in the Supabase SQL editor**, not via the CLI (the remote migration history is
empty, so `db push` is unsafe).

**The rule that prevents outages:** code that depends on a new column/table must
not reach production before its migration has been applied to the production
database. In practice:

1. Apply the migration to the **QA** Supabase project; verify on the PR
   preview.
2. Apply it to **production** as part of the release, *before or as* the code
   that needs it merges to `main`.

See [docs/ENVIRONMENTS.md](docs/ENVIRONMENTS.md) for the per-environment detail.

## Adding puzzles

### Daily puzzle and archive

Follow the [monthly pack procedure](docs/EDITORIAL.md#monthly-packs-for-the-daily-page).
Prepare the pack privately and get editorial approval before pushing a branch.
The [catalog](app/src/lib/daily/catalog.ts) supplies both the home page and archive.

### Classic

Use one [JSON file](puzzles/template.json) per publication date in `puzzles/`.
Keep corrections in the file so they survive the next database sync.

To add or change a puzzle, commit the JSON on a branch and merge as usual. The
files reach the database two ways:

- **Automatically:** a daily Vercel cron (`/api/cron/sync-puzzles`) pulls
  `puzzles/*.json` from `main` and upserts them (and soft-deletes any issue no
  longer present). Since puzzles are scheduled by `date_active` ahead of time,
  this daily cadence is plenty.
- **Immediately:** run `cd app && npm run sync-puzzles` locally (add `-- --dry-run`
  to preview), or hit the cron route with the `CRON_SECRET` bearer token for an
  instant sync.

The sync validates every file first and refuses to touch the DB if any is
malformed, so a bad puzzle can't go live.
