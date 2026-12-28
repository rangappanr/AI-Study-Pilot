/*
# Revoke unnecessary anon grants (security hardening)

1. Summary
- The app requires sign-in for all data access, so the `anon` role never needs
  privileges on any table. Previously every table carried SELECT/INSERT/UPDATE/DELETE
  grants for `anon`; RLS still blocked row access, but the grants were unnecessary
  surface area.

2. Security changes
- REVOKE ALL on all 8 tables from `anon`.
- Policies already target `authenticated` only, so no policy changes are needed.
- `authenticated` and `service_role` grants are unchanged.
*/

REVOKE ALL ON public.profiles FROM anon;
REVOKE ALL ON public.subjects FROM anon;
REVOKE ALL ON public.topics FROM anon;
REVOKE ALL ON public.exams FROM anon;
REVOKE ALL ON public.study_plans FROM anon;
REVOKE ALL ON public.plan_tasks FROM anon;
REVOKE ALL ON public.study_logs FROM anon;
REVOKE ALL ON public.quiz_results FROM anon;
