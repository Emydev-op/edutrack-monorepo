-- The predefined School Admin role can now apply result corrections (results.correct), so a
-- teacher's correction request doesn't wait for a Principal in a school whose only office user
-- is its first administrator. Appended to each school's School Admin role; anything a school
-- changed is kept.
UPDATE "school_roles"
SET "permissions" = jsonb_set(
  "permissions",
  '{results}',
  COALESCE("permissions"->'results', '[]'::jsonb) || '["correct"]'::jsonb
)
WHERE "key" = 'school_admin'
  AND NOT COALESCE("permissions"->'results', '[]'::jsonb) ? 'correct';
