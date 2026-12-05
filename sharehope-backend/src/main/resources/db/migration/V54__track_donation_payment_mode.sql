ALTER TABLE donations
    ADD COLUMN live_mode BOOLEAN NOT NULL DEFAULT TRUE;

UPDATE donations
SET live_mode = FALSE
WHERE lower(provider) = 'stripe'
  AND provider_reference NOT LIKE 'cs_live_%';

CREATE INDEX idx_donations_live_status
    ON donations (live_mode, lower(status));
