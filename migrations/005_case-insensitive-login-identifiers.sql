-- Up Migration

CREATE UNIQUE INDEX users_identifier_case_insensitive_idx ON users (lower(identifier));

-- Down Migration

DROP INDEX users_identifier_case_insensitive_idx;
