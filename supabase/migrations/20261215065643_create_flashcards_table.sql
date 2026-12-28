/*
# Create flashcards table

1. New Tables
- `flashcards` - AI-generated study cards belonging to a student:
  - `id` (uuid, primary key)
  - `user_id` (uuid, not null, defaults to the authenticated user, cascades on delete)
  - `subject_id` (uuid, nullable, references subjects; kept when subject is deleted)
  - `subject_name` (text, not null) - display name, survives subject deletion
  - `front` (text, not null) - the question or prompt side of the card
  - `back` (text, not null) - the answer side of the card
  - `created_at` (timestamptz)

2. Security
- RLS enabled on `flashcards`.
- Grant SELECT/INSERT/UPDATE/DELETE to `authenticated` only (sign-in required app);
  also granted to `service_role` for potential server-side access.
- Owner-scoped policies: each authenticated user can only access rows where
  auth.uid() = user_id, using the DEFAULT auth.uid() owner column pattern.

3. Notes
- Cards are generated from a student's subjects/topics via the existing Gemini proxy
  and saved here so decks persist across sessions.
*/

CREATE TABLE IF NOT EXISTS public.flashcards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  subject_id uuid REFERENCES public.subjects(id) ON DELETE SET NULL,
  subject_name text NOT NULL,
  front text NOT NULL,
  back text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS flashcards_user_idx ON public.flashcards(user_id);

ALTER TABLE public.flashcards ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.flashcards TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.flashcards TO service_role;

DROP POLICY IF EXISTS "flashcards_select_own" ON public.flashcards;
CREATE POLICY "flashcards_select_own" ON public.flashcards FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "flashcards_insert_own" ON public.flashcards;
CREATE POLICY "flashcards_insert_own" ON public.flashcards FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "flashcards_update_own" ON public.flashcards;
CREATE POLICY "flashcards_update_own" ON public.flashcards FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "flashcards_delete_own" ON public.flashcards;
CREATE POLICY "flashcards_delete_own" ON public.flashcards FOR DELETE
TO authenticated USING (auth.uid() = user_id);
