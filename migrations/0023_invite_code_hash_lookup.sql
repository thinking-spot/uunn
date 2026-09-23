-- Migration: Decouple invite-code lookup from the raw code
--
-- getInviteKeyAction/joinUnionAction/getUnionByInviteCodeAction used to look
-- up a union by matching the RAW invite_code column, which meant the raw
-- code transited to the server on every single join attempt (not just at
-- creation/rotation, when the server needs it anyway to store it for
-- admin display). Add a hash column and switch lookups to it, so the
-- client hashes the code locally and the server never receives the raw
-- value during a join.
--
-- Note: this does NOT change who can derive a union's content key from
-- server-held data. invite_code stays server-side (admins can still view
-- it anytime on the Members page), and the key-wrapping is still derived
-- from that same raw code, so DB/service-role-level access still yields
-- the key exactly as before. This closes the "raw code sent over the wire
-- / logged on every join attempt" exposure, not the DB-access threat.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

ALTER TABLE "Unions" ADD COLUMN IF NOT EXISTS invite_code_hash TEXT;

-- One-time backfill for existing unions. The server already holds the raw
-- code for every existing row (that's the status quo this migration keeps),
-- so this read isn't new exposure.
UPDATE "Unions"
SET invite_code_hash = encode(digest(invite_code, 'sha256'), 'hex')
WHERE invite_code_hash IS NULL AND invite_code IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_unions_invite_code_hash ON "Unions"(invite_code_hash);
