-- Local resets and CI run after 002_seed.sql, which schedules the sample
-- puzzles by database date (UTC). Keep the first Classic sample playable
-- when New York is still on the preceding date. Never move a real puzzle.
WITH publication AS (
  SELECT (now() AT TIME ZONE 'America/New_York')::date AS today
)
UPDATE public.puzzles
SET date_active = today,
    vol = EXTRACT(YEAR FROM today)::int % 100,
    issue_no = EXTRACT(DOY FROM today)::int
FROM publication
WHERE title = 'The Midnight Bridge'
  AND date_active = today + 1
  AND NOT EXISTS (SELECT 1 FROM public.puzzles WHERE date_active = today);
