/*
# Update subjects.color default to ice blue

1. Summary
- The default color for new subjects was the old indigo brand color.
- New default matches the ice blue palette used across the app.

2. Changes
- ALTER TABLE subjects: change default of `color` from '#4F46E5' to '#0286c4'.
- Existing rows keep their colors; no data changes.
*/

ALTER TABLE public.subjects ALTER COLUMN color SET DEFAULT '#0286c4';
