-- One row per anonymous referral click. Rows are only appended, so
-- simultaneous clicks never contend for a shared counter.
CREATE TABLE outbound_referrals (
  id TEXT PRIMARY KEY,
  observed_on TEXT NOT NULL,
  rescue TEXT NOT NULL,
  dog TEXT NOT NULL DEFAULT '',
  surface TEXT NOT NULL,
  kind TEXT NOT NULL,
  destination_host TEXT NOT NULL
);

CREATE INDEX outbound_referrals_observed_on ON outbound_referrals (observed_on);
