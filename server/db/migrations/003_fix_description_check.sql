DO $$
DECLARE
  constraint_name text;
BEGIN
  SELECT conname INTO constraint_name
  FROM pg_constraint
  WHERE conrelid = 'lots'::regclass
    AND contype = 'c'
    AND pg_get_constraintdef(oid) ~ 'title.*>=\s*5';

  IF constraint_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE lots DROP CONSTRAINT %I', constraint_name);
  END IF;
END $$;

ALTER TABLE lots
  DROP CONSTRAINT IF EXISTS lots_description_check;

ALTER TABLE lots
  ADD CONSTRAINT lots_description_check
  CHECK (char_length(trim(description)) >= 5);