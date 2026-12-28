/*
# StudyPilot AI - core schema

1. New Tables
- `profiles`            - one row per student: full_name, course, college, semester,
                          daily study target (minutes), preferred study times (text array),
                          break preference, onboarding_completed flag.
- `subjects`            - a student's subjects: name, color, difficulty (easy|medium|hard).
- `topics`              - syllabus topics belonging to a subject: title, status
                          (pending|in_progress|completed), estimated minutes.
- `exams`               - exam entries: subject, title, exam date.
- `study_plans`         - a generated plan: date range, strategy, total hours, source (ai|smart).
- `plan_tasks`          - individual study blocks in a plan: subject, topic, date,
                          start/end time, duration, status (pending|done|missed).
- `study_logs`          - minutes studied per day, used for streaks and weekly summaries.
- `quiz_results`        - quiz attempts: subject, score, total questions, taken at.

2. Relationships
- All tables (except profiles) reference profiles(id) with ON DELETE CASCADE.
- profiles.id references auth.users(id) with ON DELETE CASCADE.

3. Security
- RLS enabled on every table.
- All policies scoped TO authenticated with auth.uid() ownership checks.
- Subjects/topics scoped through profiles; child rows scoped through their parent subject/plan.
- Grants: SELECT/INSERT/UPDATE/DELETE for authenticated on all tables; service_role granted
  for future server-side access.
*/

-- profiles ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  course text NOT NULL DEFAULT '',
  college text NOT NULL DEFAULT '',
  semester integer NOT NULL DEFAULT 1,
  daily_target_minutes integer NOT NULL DEFAULT 120,
  preferred_timings text[] NOT NULL DEFAULT '{}',
  break_preference text NOT NULL DEFAULT 'short',
  onboarding_completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO service_role;

DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT
TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT
TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE
TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_delete_own" ON public.profiles;
CREATE POLICY "profiles_delete_own" ON public.profiles FOR DELETE
TO authenticated USING (auth.uid() = id);

-- subjects ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  color text NOT NULL DEFAULT '#4F46E5',
  difficulty text NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy','medium','hard')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.subjects TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.subjects TO service_role;

DROP POLICY IF EXISTS "subjects_select_own" ON public.subjects;
CREATE POLICY "subjects_select_own" ON public.subjects FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "subjects_insert_own" ON public.subjects;
CREATE POLICY "subjects_insert_own" ON public.subjects FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "subjects_update_own" ON public.subjects;
CREATE POLICY "subjects_update_own" ON public.subjects FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "subjects_delete_own" ON public.subjects;
CREATE POLICY "subjects_delete_own" ON public.subjects FOR DELETE
TO authenticated USING (auth.uid() = user_id);

-- topics ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  subject_id uuid NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  title text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','in_progress','completed')),
  estimated_minutes integer NOT NULL DEFAULT 45,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS topics_subject_idx ON public.topics(subject_id);

ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.topics TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.topics TO service_role;

DROP POLICY IF EXISTS "topics_select_own" ON public.topics;
CREATE POLICY "topics_select_own" ON public.topics FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "topics_insert_own" ON public.topics;
CREATE POLICY "topics_insert_own" ON public.topics FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "topics_update_own" ON public.topics;
CREATE POLICY "topics_update_own" ON public.topics FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "topics_delete_own" ON public.topics;
CREATE POLICY "topics_delete_own" ON public.topics FOR DELETE
TO authenticated USING (auth.uid() = user_id);

-- exams -------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  subject_id uuid REFERENCES public.subjects(id) ON DELETE SET NULL,
  title text NOT NULL,
  exam_date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS exams_date_idx ON public.exams(exam_date);

ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.exams TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exams TO service_role;

DROP POLICY IF EXISTS "exams_select_own" ON public.exams;
CREATE POLICY "exams_select_own" ON public.exams FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "exams_insert_own" ON public.exams;
CREATE POLICY "exams_insert_own" ON public.exams FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "exams_update_own" ON public.exams;
CREATE POLICY "exams_update_own" ON public.exams FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "exams_delete_own" ON public.exams;
CREATE POLICY "exams_delete_own" ON public.exams FOR DELETE
TO authenticated USING (auth.uid() = user_id);

-- study plans -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.study_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  start_date date NOT NULL,
  end_date date NOT NULL,
  strategy text NOT NULL DEFAULT 'balanced',
  total_hours numeric(6,2) NOT NULL DEFAULT 0,
  source text NOT NULL DEFAULT 'smart' CHECK (source IN ('ai','smart')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.study_plans ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.study_plans TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.study_plans TO service_role;

DROP POLICY IF EXISTS "study_plans_select_own" ON public.study_plans;
CREATE POLICY "study_plans_select_own" ON public.study_plans FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "study_plans_insert_own" ON public.study_plans;
CREATE POLICY "study_plans_insert_own" ON public.study_plans FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "study_plans_update_own" ON public.study_plans;
CREATE POLICY "study_plans_update_own" ON public.study_plans FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "study_plans_delete_own" ON public.study_plans;
CREATE POLICY "study_plans_delete_own" ON public.study_plans FOR DELETE
TO authenticated USING (auth.uid() = user_id);

-- plan tasks --------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.plan_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES public.study_plans(id) ON DELETE CASCADE,
  subject_id uuid REFERENCES public.subjects(id) ON DELETE SET NULL,
  topic_id uuid REFERENCES public.topics(id) ON DELETE SET NULL,
  task_date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  subject_name text NOT NULL,
  topic_title text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','done','missed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS plan_tasks_date_idx ON public.plan_tasks(task_date);

ALTER TABLE public.plan_tasks ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.plan_tasks TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.plan_tasks TO service_role;

DROP POLICY IF EXISTS "plan_tasks_select_own" ON public.plan_tasks;
CREATE POLICY "plan_tasks_select_own" ON public.plan_tasks FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "plan_tasks_insert_own" ON public.plan_tasks;
CREATE POLICY "plan_tasks_insert_own" ON public.plan_tasks FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "plan_tasks_update_own" ON public.plan_tasks;
CREATE POLICY "plan_tasks_update_own" ON public.plan_tasks FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "plan_tasks_delete_own" ON public.plan_tasks;
CREATE POLICY "plan_tasks_delete_own" ON public.plan_tasks FOR DELETE
TO authenticated USING (auth.uid() = user_id);

-- study logs --------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.study_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  log_date date NOT NULL,
  minutes integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, log_date)
);

ALTER TABLE public.study_logs ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.study_logs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.study_logs TO service_role;

DROP POLICY IF EXISTS "study_logs_select_own" ON public.study_logs;
CREATE POLICY "study_logs_select_own" ON public.study_logs FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "study_logs_insert_own" ON public.study_logs;
CREATE POLICY "study_logs_insert_own" ON public.study_logs FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "study_logs_update_own" ON public.study_logs;
CREATE POLICY "study_logs_update_own" ON public.study_logs FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "study_logs_delete_own" ON public.study_logs;
CREATE POLICY "study_logs_delete_own" ON public.study_logs FOR DELETE
TO authenticated USING (auth.uid() = user_id);

-- quiz results ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.quiz_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  subject_id uuid REFERENCES public.subjects(id) ON DELETE SET NULL,
  subject_name text NOT NULL,
  score integer NOT NULL DEFAULT 0,
  total integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.quiz_results ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.quiz_results TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.quiz_results TO service_role;

DROP POLICY IF EXISTS "quiz_results_select_own" ON public.quiz_results;
CREATE POLICY "quiz_results_select_own" ON public.quiz_results FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "quiz_results_insert_own" ON public.quiz_results;
CREATE POLICY "quiz_results_insert_own" ON public.quiz_results FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "quiz_results_update_own" ON public.quiz_results;
CREATE POLICY "quiz_results_update_own" ON public.quiz_results FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "quiz_results_delete_own" ON public.quiz_results;
CREATE POLICY "quiz_results_delete_own" ON public.quiz_results FOR DELETE
TO authenticated USING (auth.uid() = user_id);
