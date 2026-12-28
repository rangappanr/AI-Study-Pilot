import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Plus, Sparkles, Trash2 } from 'lucide-react';
import Logo from '@/components/Logo';
import DarkModeToggle from '@/components/DarkModeToggle';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { SUBJECT_COLORS, PREFERRED_TIMINGS, type Difficulty } from '@/lib/types';
import { generateTopicBreakdown } from '@/lib/ai';

interface SubjectDraft {
  name: string;
  difficulty: Difficulty;
  topics: string[];
  examDate: string;
  topicInput: string;
  aiLoading: boolean;
}

const STEPS = ['Profile', 'Subjects & Syllabus', 'Exams', 'Study Preferences'];
const STEP_PATHS = ['', 'subjects', 'exams', 'prefs'];

function newSubject(): SubjectDraft {
  return { name: '', difficulty: 'medium', topics: [], examDate: '', topicInput: '', aiLoading: false };
}

export default function Onboarding() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [course, setCourse] = useState('');
  const [college, setCollege] = useState('');
  const [semester, setSemester] = useState(1);
  const [subjects, setSubjects] = useState<SubjectDraft[]>([newSubject()]);
  const [hoursPerDay, setHoursPerDay] = useState(3);
  const [timings, setTimings] = useState<string[]>(['Morning (8–12 PM)', 'Evening (5–9 PM)']);
  const [breakPref, setBreakPref] = useState('short');
  const [dailyTarget, setDailyTarget] = useState(3);

  const addSubject = () => setSubjects((s) => [...s, newSubject()]);
  const removeSubject = (i: number) => setSubjects((s) => (s.length > 1 ? s.filter((_, idx) => idx !== i) : s));
  const patchSubject = (i: number, patch: Partial<SubjectDraft>) =>
    setSubjects((s) => s.map((sub, idx) => (idx === i ? { ...sub, ...patch } : sub)));

  const aiBreakdown = async (i: number) => {
    const sub = subjects[i];
    if (!sub.name.trim()) return;
    patchSubject(i, { aiLoading: true });
    try {
      const topics = await generateTopicBreakdown(sub.name, `${sub.name} full syllabus for semester ${semester}`);
      patchSubject(i, { topics, aiLoading: false });
    } catch {
      patchSubject(i, { aiLoading: false });
    }
  };

  const finish = async () => {
    setError(null);
    setBusy(true);
    try {
      const { error: perr } = await supabase.from('profiles').upsert({
        id: user!.id,
        full_name: fullName.trim() || 'Student',
        course: course.trim(),
        college: college.trim(),
        semester,
        daily_target_minutes: Math.round(dailyTarget * 60),
        preferred_timings: timings,
        break_preference: breakPref,
        onboarding_completed: true,
        updated_at: new Date().toISOString(),
      });
      if (perr) throw perr;

      for (const [idx, sub] of subjects.entries()) {
        if (!sub.name.trim()) continue;
        const { data: created, error: serr } = await supabase
          .from('subjects')
          .insert({ name: sub.name.trim(), difficulty: sub.difficulty, color: SUBJECT_COLORS[idx % SUBJECT_COLORS.length] })
          .select()
          .single();
        if (serr) throw serr;
        const cleanTopics = sub.topics.map((t) => t.trim()).filter(Boolean);
        if (cleanTopics.length > 0) {
          const { error: terr } = await supabase
            .from('topics')
            .insert(cleanTopics.map((t) => ({ subject_id: created.id, title: t })));
          if (terr) throw terr;
        }
        if (sub.examDate) {
          const { error: eerr } = await supabase
            .from('exams')
            .insert({ title: `${sub.name.trim()} Exam`, exam_date: sub.examDate, subject_id: created.id });
          if (eerr) throw eerr;
        }
      }
      navigate('/app/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setBusy(false);
    }
  };

  const canNext =
    step === 0 ? fullName.trim().length > 0 && course.trim().length > 0
    : step === 1 ? subjects.some((s) => s.name.trim() && s.topics.length > 0)
    : true;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-navy-950">
      <div className="absolute right-4 top-4"><DarkModeToggle /></div>
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex justify-center"><Logo size="lg" /></div>

        {/* Stepper */}
        <div className="mb-8 flex items-center justify-between">
          {STEPS.map((label, i) => (
            <div key={label} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full font-display text-sm font-bold transition ${
                    i < step
                      ? 'bg-ice-500 text-white'
                      : i === step
                      ? 'bg-ice-600 text-white shadow-md shadow-ice-600/30'
                      : 'bg-slate-200 text-slate-500 dark:bg-navy-800 dark:text-slate-400'
                  }`}
                >
                  {i < step ? <Check className="h-4 w-4" /> : i + 1}
                </div>
                <span className={`text-xs font-medium ${i === step ? 'text-ice-600 dark:text-ice-400' : 'text-slate-500 dark:text-slate-400'}`}>
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && <div className={`mx-2 h-0.5 flex-1 rounded ${i < step ? 'bg-ice-500' : 'bg-slate-200 dark:bg-navy-800'}`} />}
            </div>
          ))}
        </div>

        <div className="card p-6 sm:p-8 animate-fade-up" key={step}>
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Tell us about yourself</h2>
              <div>
                <label className="label" htmlFor="ob-name">Full name</label>
                <input id="ob-name" className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Ada Lovelace" />
              </div>
              <div>
                <label className="label" htmlFor="ob-course">Course / Program</label>
                <input id="ob-course" className="input" value={course} onChange={(e) => setCourse(e.target.value)} placeholder="B.Tech AI & Machine Learning" />
              </div>
              <div>
                <label className="label" htmlFor="ob-college">College / University</label>
                <input id="ob-college" className="input" value={college} onChange={(e) => setCollege(e.target.value)} placeholder="ABC Institute of Technology" />
              </div>
              <div>
                <label className="label" htmlFor="ob-sem">Semester</label>
                <select id="ob-sem" className="input" value={semester} onChange={(e) => setSemester(Number(e.target.value))}>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => <option key={s} value={s}>Semester {s}</option>)}
                </select>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Your subjects & syllabus</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Add each subject, its difficulty, and the topics you need to cover. Use the AI button to split a
                  subject into topics automatically.
                </p>
              </div>
              {subjects.map((sub, i) => (
                <div key={i} className="rounded-2xl border border-slate-200 p-4 dark:border-navy-800">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: SUBJECT_COLORS[i % SUBJECT_COLORS.length] }} />
                    <input
                      className="input"
                      placeholder={`Subject ${i + 1} name (e.g. Machine Learning)`}
                      value={sub.name}
                      onChange={(e) => patchSubject(i, { name: e.target.value })}
                    />
                    {subjects.length > 1 && (
                      <button onClick={() => removeSubject(i)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10" aria-label="Remove subject">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Difficulty:</span>
                    {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
                      <button
                        key={d}
                        onClick={() => patchSubject(i, { difficulty: d })}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition ${
                          sub.difficulty === d
                            ? 'bg-ice-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-navy-800 dark:text-slate-300'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <input
                      className="input"
                      placeholder="Type a topic and press Enter"
                      value={sub.topicInput}
                      onChange={(e) => patchSubject(i, { topicInput: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && sub.topicInput.trim()) {
                          patchSubject(i, { topics: [...sub.topics, sub.topicInput.trim()], topicInput: '' });
                        }
                      }}
                    />
                    <button
                      onClick={() => {
                        if (sub.topicInput.trim()) patchSubject(i, { topics: [...sub.topics, sub.topicInput.trim()], topicInput: '' });
                      }}
                      className="btn-secondary !px-3"
                      aria-label="Add topic"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => aiBreakdown(i)}
                      disabled={sub.aiLoading || !sub.name.trim()}
                      className="btn-secondary !px-3 !text-ice-600 dark:!text-ice-400"
                      title="Break syllabus into topics with AI"
                    >
                      <Sparkles className="h-4 w-4" /> {sub.aiLoading ? 'Thinking…' : 'AI split'}
                    </button>
                  </div>
                  {sub.topics.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {sub.topics.map((t, ti) => (
                        <span key={ti} className="inline-flex items-center gap-1 rounded-full bg-ice-50 px-3 py-1 text-xs font-medium text-ice-700 dark:bg-ice-500/15 dark:text-ice-300">
                          {t}
                          <button onClick={() => patchSubject(i, { topics: sub.topics.filter((_, x) => x !== ti) })} aria-label={`Remove ${t}`}>
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <button onClick={addSubject} className="btn-secondary w-full border-dashed">
                <Plus className="h-4 w-4" /> Add another subject
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Exam dates</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Optional but recommended — subjects with upcoming exams get prioritized in your plan.
              </p>
              {subjects.filter((s) => s.name.trim()).map((sub, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-40 shrink-0 truncate text-sm font-medium text-slate-700 dark:text-slate-300">{sub.name}</span>
                  <input
                    type="date"
                    className="input"
                    value={sub.examDate}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => {
                      const v = e.target.value;
                      setSubjects((s) => s.map((x) => (x.name === sub.name ? { ...x, examDate: v } : x)));
                    }}
                  />
                </div>
              ))}
              {subjects.every((s) => !s.name.trim()) && (
                <p className="text-sm text-slate-400">Go back and add subjects first.</p>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Study preferences</h2>
              <div>
                <label className="label">Hours available per day: <span className="text-ice-600 dark:text-ice-400">{hoursPerDay}h</span></label>
                <input type="range" min={1} max={10} step={0.5} value={hoursPerDay} onChange={(e) => {
                  const v = Number(e.target.value);
                  setHoursPerDay(v);
                  setDailyTarget(v);
                }} className="w-full accent-ice-600" />
              </div>
              <div>
                <span className="label">Preferred study timings</span>
                <div className="flex flex-wrap gap-2">
                  {PREFERRED_TIMINGS.map((t) => (
                    <button
                      key={t}
                      onClick={() => setTimings((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]))}
                      className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                        timings.includes(t)
                          ? 'bg-ice-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-navy-800 dark:text-slate-300'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="label">Break preference</span>
                <div className="flex gap-2">
                  {[
                    { id: 'short', label: 'Short breaks (5 min)' },
                    { id: 'long', label: 'Long breaks (15 min)' },
                    { id: 'none', label: 'Power through' },
                  ].map((b) => (
                    <button
                      key={b.id}
                      onClick={() => setBreakPref(b.id)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                        breakPref === b.id ? 'bg-ice-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-navy-800 dark:text-slate-300'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-xl bg-ice-50 p-4 text-sm text-ice-700 dark:bg-ice-500/10 dark:text-ice-300">
                Daily study target: <strong>{dailyTarget} hours</strong> — you can change this anytime in Settings.
              </div>
            </div>
          )}

          {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">{error}</p>}

          <div className="mt-8 flex items-center justify-between">
            <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="btn-secondary">
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            {step < STEPS.length - 1 ? (
              <button onClick={() => setStep((s) => s + 1)} disabled={!canNext} className="btn-primary">
                Continue <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button onClick={finish} disabled={busy} className="btn-primary shadow-glow">
                <Check className="h-4 w-4" /> {busy ? 'Setting up…' : 'Finish setup'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
