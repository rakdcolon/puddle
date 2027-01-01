# Puddle editorial rules

The puzzle should be the hard part, not its wording. Use familiar words, short
sentences and explicit rules. Remove decorative backstory and needless characters.
Water imagery is optional and subtle; do not force frogs, swamps, ponds or animal
substitutions into an otherwise clear problem. Historical puzzles are examples of
the data format, not a style guide for new writing.

Adapt the source in original language. Keep the essential logic intact, or explain
which rules changed and solve the revised problem independently. Record the source,
author, license and changes; visible attribution belongs in the published solution.
Do not claim to have inspected an image that the source adapter cannot read.
Hints should progressively reveal the method without stating the final answer.

## Monthly packs for the daily page

The home page and its archive read `app/src/lib/daily/catalog.ts`. The Classic
publisher, database sync and its agent files are separate. For the daily page,
prepare the entire month privately. Git history is public even before a date
unlocks. Get editorial approval before pushing a pack.

1. Add one `YYYY-MM.json` file to `app/src/lib/daily/content/` in date order.
   Use unique titles, original wording, an explicit answer format, accepted
   variants, two progressive hints and a worked solution. Use `source: null`
   for original puzzles. Check for similar mechanics in the recent archive.
2. Solve each puzzle independently of its proposed answer. Enumerate feasible
   choices for constrained puzzles. Prove that a claimed optimum can be attained
   and cannot be beaten. For word puzzles, check for other valid readings.
3. Import the file into the catalog and include it in `editions`. For optional
   boards, keep only public setup data in `board.items`. Add interaction tests
   for new boards. Check the clue, hints, answer and reveal on small and large
   screens, including a fresh page load on either side of midnight in New York.
4. From `app/`, run `npm run typecheck`, `npm run test:coverage`,
   `npm run test:agent` and `npm run build`. The integration tests check full
   consecutive months beginning January 2027 and compare the files to the
   served catalog. Release through the normal reviewed PR and CI process.
5. Read `/api/editions` on production after deployment. Confirm the first
   entry is today and `firstMissingDate` is after the last approved date.
   This field identifies the first gap starting today, even if later dates
   are covered. A passing build alone cannot confirm live coverage.

## Calendar editions

Use the publication date in America/New_York. `vol` is the year's last two digits;
`issue_no` is the day of year. Display Arabic numerals: **Vol. 26 · No. 271** for
2026-09-28. January 1 is No. 1, and December 31 is No. 365 or No. 366 in a leap year.
Missing publication days leave gaps; do not compress numbering to count published
puzzles. Historical puzzles use their original publication dates under this rule.

The curator derives these labels when saving, and the admin form derives them
from its date field. Full publication dates identify files, drafts and sync rows;
day numbers alone are not unique across years. Existing archive filenames stay
unchanged to preserve references; their metadata has been renumbered. New agent
files use `YYYY-MM-DD-agent.json` with `provenance/YYYY-MM-DD.json`.

## Calendar migration rollout

The `calendar_editions` migration drops global issue-number uniqueness, relabels
existing rows in place and enforces agreement between date, year and day number.
Puzzle UUIDs, solve records and source text remain unchanged. Sync/import now use
the existing unique publication date, and soft deletion targets UUIDs.

Apply the migration before the new sync code runs. Coordinate migration and merge
away from the 05:00 UTC archive sync: old sync code requires the removed issue-only
constraint, while new code requires the updated calendar metadata. During this
short transition reads remain available, but old sync/import writes will fail.
Do not merge new-format puzzle PRs before this release. A code-only rollback is
insufficient after the constraint change; use a forward fix or a reviewed database
rollback together with the corresponding code and archive version.
