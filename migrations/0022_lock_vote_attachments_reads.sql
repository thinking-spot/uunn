-- Migration: Lock VoteAttachments table reads to union members
--
-- The v1 schema shipped `"Members Read Attachments" ON "VoteAttachments"
-- FOR SELECT USING (true)` — despite the name, this let anyone holding the
-- shipped NEXT_PUBLIC_SUPABASE_ANON_KEY read every row via the Supabase
-- REST API with no login at all. Each row is just two UUIDs (vote_id,
-- document_id), but that's enough to map the vote<->document attachment
-- graph across every union on the platform.
--
-- Every sibling table (Messages, Documents, Votes, VoteResponses,
-- AllianceKeys, AllianceMessages) had its equivalent hole closed in the
-- 0006 hardening pass; this one was missed and never revisited. Close it
-- now, using the same membership-join pattern already used for
-- VoteResponses INSERT (0006) rather than a bare `auth.uid() IS NOT NULL`
-- check — this app's own auth is custom (NextAuth, not Supabase Auth), so
-- auth.uid() is NULL for all in-app traffic today, but a real
-- membership-scoped policy stays correct even if a Supabase Auth bridge is
-- ever added later (e.g. for Realtime), rather than silently reopening.
--
-- In-app reads go through server actions using supabaseAdmin (which
-- bypasses RLS), so this is purely a defense against direct REST API
-- access by an unauthenticated or non-member caller.

DROP POLICY IF EXISTS "Members Read Attachments" ON "VoteAttachments";

CREATE POLICY "Members Read Attachments" ON "VoteAttachments" FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM "Memberships"
        WHERE "Memberships".union_id = (SELECT union_id FROM "Votes" WHERE id = "VoteAttachments".vote_id)
        AND "Memberships".user_id = auth.uid()
    )
);
