import { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { PREFERRED_TIMINGS, type Profile } from '@/lib/types';

export default function Settings() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      if (!user) return;
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
      setProfile(data as Profile | null);
    })();
  }, [user]);

  const patch = (p: Partial<Profile>) => setProfile((cur) => (cur ? { ...cur, ...p } : cur));

  const save = async () => {
    if (!profile) return;
    setBusy(true);
    await supabase.from('profiles').update({
      full_name: profile.full_name,
      course: profile.course,
      college: profile.college,
      semester: profile.semester,
      daily_target_minutes: profile.daily_target_minutes,
      preferred_timings: profile.preferred_timings,
      break_preference: profile.break_preference,
      updated_at: new Date().toISOString(),
    }).eq('id', profile.id);
    setBusy(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  if (!profile) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-ice-600" /></div>;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>

      <div className="card space-y-4 p-6">
        <h3 className="font-display font-semibold text-slate-900 dark:text-white">Profile</h3>
        <div>
          <label className="label" htmlFor="set-name">Full name</label>
          <input id="set-name" className="input" value={profile.full_name} onChange={(e) => patch({ full_name: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="set-course">Course</label>
          <input id="set-course" className="input" value={profile.course} onChange={(e) => patch({ course: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="set-college">College</label>
          <input id="set-college" className="input" value={profile.college} onChange={(e) => patch({ college: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="set-sem">Semester</label>
          <select id="set-sem" className="input" value={profile.semester} onChange={(e) => patch({ semester: Number(e.target.value) })}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => <option key={s} value={s}>Semester {s}</option>)}
          </select>
        </div>
      </div>

      <div className="card space-y-4 p-6">
        <h3 className="font-display font-semibold text-slate-900 dark:text-white">Study preferences</h3>
        <div>
          <label className="label" htmlFor="set-target">Daily target (minutes)</label>
          <input id="set-target" type="number" min={15} max={720} step={15} className="input"
            value={profile.daily_target_minutes} onChange={(e) => patch({ daily_target_minutes: Number(e.target.value) })} />
        </div>
        <div>
          <span className="label">Preferred timings</span>
          <div className="flex flex-wrap gap-2">
            {PREFERRED_TIMINGS.map((t) => (
              <button
                key={t}
                onClick={() => patch({
                  preferred_timings: profile.preferred_timings.includes(t)
                    ? profile.preferred_timings.filter((x) => x !== t)
                    : [...profile.preferred_timings, t],
                })}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  profile.preferred_timings.includes(t) ? 'bg-ice-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-navy-800 dark:text-slate-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="label">Break preference</span>
          <div className="flex flex-wrap gap-2">
            {['short', 'long', 'none'].map((b) => (
              <button
                key={b}
                onClick={() => patch({ break_preference: b })}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition ${
                  profile.break_preference === b ? 'bg-ice-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-navy-800 dark:text-slate-300'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button onClick={save} disabled={busy} className="btn-primary">
        {saved ? <><Check className="h-4 w-4" /> Saved</> : busy ? 'Saving…' : 'Save changes'}
      </button>
      <p className="text-sm text-slate-500 dark:text-slate-400">Signed in as <strong>{user?.email}</strong></p>
    </div>
  );
}
