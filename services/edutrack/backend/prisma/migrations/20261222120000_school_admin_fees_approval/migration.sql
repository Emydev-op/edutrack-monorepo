-- The predefined School Admin role can now set fees (finance.invoice) and approve results
-- (results.approve), so a school's first administrator can finish setup and run results alone.
-- Appended to each school's School Admin role; anything a school changed is kept.
UPDATE "school_roles"
SET "permissions" = jsonb_set(
  "permissions",
  '{finance}',
  COALESCE("permissions"->'finance', '[]'::jsonb) || '["invoice"]'::jsonb
)
WHERE "key" = 'school_admin'
  AND NOT COALESCE("permissions"->'finance', '[]'::jsonb) ? 'invoice';

UPDATE "school_roles"
SET "permissions" = jsonb_set(
  "permissions",
  '{results}',
  COALESCE("permissions"->'results', '[]'::jsonb) || '["approve"]'::jsonb
)
WHERE "key" = 'school_admin'
  AND NOT COALESCE("permissions"->'results', '[]'::jsonb) ? 'approve';
