ALTER TABLE users
    ADD COLUMN protected_owner BOOLEAN NOT NULL DEFAULT FALSE;

UPDATE users
SET protected_owner = TRUE,
    updated_at = NOW()
WHERE LOWER(email) = 'kristyn@sharehopeforall.org';

CREATE UNIQUE INDEX ux_users_single_protected_owner
    ON users (protected_owner)
    WHERE protected_owner = TRUE;
