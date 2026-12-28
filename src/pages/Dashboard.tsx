import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar,
} from 'recharts';
import {
  BookOpen, CheckCircle2, Circle, Flame, Target, CalendarClock, ChevronRight, Loader2, Sparkles, TrendingUp,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useData } from '@/lib/store';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/lib/types';
import { todayISO, formatDay, formatShort, addDaysISO, to12h, formatMinutes } from '@/lib/date';

const PIE_COLORS = ['#10B981', '#F59E0B', '#94A3B8'];

export default function Dashboard() {
  const { user } = useAuth();
  const { subjects, topics, exams, tasks, logs, loadAll, loading } = useData();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    (async () => {
      await loadAll();
      const { session } = await supabase.auth.getSession().then((d) => d.data);
      if (session) {
        const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
        setProfile(data as Profile | null);
      }
    })();
  }, [loadAll]);

  const today = todayISO();

  const stats = useMemo(() => {
    const total = topics.length;
    const done = topics.filter((t) => t.status === 'completed').length;
    const inProg = topics.filter((t) => t.status === 'in_progress').length;
    const todayTasks = tasks.filter((t) => t.task_date === today);
    const upcomingExams = exams
      .filter((e) => e.exam_date >= today)
      .sort((a, b) => a.exam_date.localeCompare(b.exam_date))
      .slice(0, 4);

    // Streak: consecutive days ending today (or yesterday) with minutes >= 30.
    const logByDate = new Map(logs.map((l) => [l.log_date, l.minutes]));
    let streak = 0;
    let cursor = logByDate.get(today) !== undefined && logByDate.get(today)! > 0 ? today : addDaysISO(today, -1);
    while ((logByDate.get(cursor) ?? 0) > 0 && streak < 365) {
      streak += 1;
      cursor = addDaysISO(cursor, -1);
    }

    // Weekly summary (last 7 days).
    const week = Array.from({ length: 7 }, (_, i) => {
      const d = addDaysISO(today, i - 6);
      return { day: formatShort(d), date: d, minutes: logByDate.get(d) ?? 0 };
    });

    const subjectProgress = subjects.map((s) => {
      const sTopics = topics.filter((t) => t.subject_id === s.id);
      const sDone = sTopics.filter((t) => t.status === 'completed').length;
      return { name: s.name, done: sDone, total: sTopics.length, color: s.color };
    });

    return {
      total, done, inProg, pending: total - done - inProg,
      completion: total === 0 ? 0 : Math.round((done / total) * 100),
      todayTasks, upcomingExams, streak, week, subjectProgress,
      todayMinutes: logByDate.get(today) ?? 0,
    };
  }, [topics, tasks, exams, logs, subjects, today]);

  const targetMinutes = profile?.daily_target_minutes ?? 180;
  const targetProgress = Math.min(100, Math.round((stats.todayMinutes / targetMinutes) * 100));

  if (loading && !useData.getState().loaded) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-ice-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="animate-fade-up">
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Welcome back, {(profile?.full_name || user?.email || 'Student').split(' ')[0]}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{formatDay(today)} · Let's make today count.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { icon: BookOpen, label: 'Subjects', value: subjects.length, tint: 'bg-blue-500/10 text-blue-600 dark:text-blue-400' },
          { icon: CheckCircle2, label: 'Completed topics', value: stats.done, tint: 'bg-ice-500/10 text-ice-600 dark:text-ice-400' },
          { icon: Circle, label: 'Pending topics', value: stats.pending + stats.inProg, tint: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
          { icon: Flame, label: 'Study streak', value: `${stats.streak} ${stats.streak === 1 ? 'day' : 'days'}`, tint: 'bg-orange-500/10 text-orange-600 dark:text-orange-400' },
        ].map(({ icon: Icon, label, value, tint }, i) => (
          <div key={label} className={`card p-5 animate-fade-up delay-${i * 75}`}>
            <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${tint}`}>
              <Icon className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            </div>
            <p className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
          </div>
        ))}
      </div>

      {/* Completion + daily target */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-6 animate-fade-up lg:col-span-1">
          <h3 className="font-display font-semibold text-slate-900 dark:text-white">Syllabus completion</h3>
          <div className="mt-4 flex items-center justify-center">
            <div className="relative h-36 w-36">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle cx="60" cy="60" r="52" fill="none" strokeWidth="12" className="stroke-slate-100 dark:stroke-navy-800" />
                <circle
                  cx="60" cy="60" r="52" fill="none" strokeWidth="12" strokeLinecap="round"
                  className="stroke-ice-600 transition-all duration-1000"
                  strokeDasharray={`${(stats.completion / 100) * 326.7} 326.7`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-3xl font-bold text-slate-900 dark:text-white">{stats.completion}%</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{stats.done}/{stats.total} topics</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6 animate-fade-up delay-75 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-slate-900 dark:text-white">Today's study schedule</h3>
            <Link to="/app/plan" className="flex items-center text-sm font-medium text-ice-600 hover:underline dark:text-ice-400">
              Full plan <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          {stats.todayTasks.length === 0 ? (
            <div className="mt-6 flex flex-col items-center gap-3 py-6 text-center">
              <CalendarClock className="h-10 w-10 text-slate-300 dark:text-navy-700" />
              <p className="text-sm text-slate-500 dark:text-slate-400">No study blocks for today yet.</p>
              <Link to="/app/plan" className="btn-primary !py-2 !text-xs">Generate a plan</Link>
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {stats.todayTasks.map((t) => (
                <li key={t.id} className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 dark:bg-navy-800/60">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${t.status === 'done' ? 'bg-ice-400' : 'bg-ice-500'}`} />
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-sm font-medium ${t.status === 'done' ? 'text-slate-400 line-through dark:text-slate-500' : 'text-slate-800 dark:text-slate-200'}`}>
                      {t.topic_title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t.subject_name} · {to12h(t.start_time)}–{to12h(t.end_time)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-6 animate-fade-up lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-slate-900 dark:text-white">Weekly study summary</h3>
            <TrendingUp className="h-4 w-4 text-ice-500" />
          </div>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.week} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="minGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0286c4" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#0286c4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-navy-800" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} className="text-slate-400" axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v: number) => formatMinutes(v)} />
                <Tooltip
                  formatter={(v) => [formatMinutes(Number(v)), 'Studied']}
                  contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13 }}
                />
                <Area type="monotone" dataKey="minutes" stroke="#0286c4" strokeWidth={2.5} fill="url(#minGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6 animate-fade-up delay-75">
          <h3 className="font-display font-semibold text-slate-900 dark:text-white">Daily target</h3>
          <div className="mt-4 flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0">
              <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                <circle cx="50" cy="50" r="42" fill="none" strokeWidth="10" className="stroke-slate-100 dark:stroke-navy-800" />
                <circle
                  cx="50" cy="50" r="42" fill="none" strokeWidth="10" strokeLinecap="round"
                  className={targetProgress >= 100 ? 'stroke-ice-500' : 'stroke-ice-600'}
                  strokeDasharray={`${(targetProgress / 100) * 263.9} 263.9`}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center font-display text-sm font-bold text-slate-900 dark:text-white">
                {targetProgress}%
              </span>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-slate-900 dark:text-white">{formatMinutes(stats.todayMinutes)}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">of {formatMinutes(targetMinutes)} target</p>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Upcoming exams</h4>
            {stats.upcomingExams.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">No exams scheduled. <Link to="/app/exams" className="text-ice-600 hover:underline dark:text-ice-400">Add one</Link></p>
            ) : (
              stats.upcomingExams.map((e) => {
                const days = Math.round((new Date(e.exam_date + 'T00:00:00').getTime() - new Date(today + 'T00:00:00').getTime()) / 86400000);
                return (
                  <div key={e.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-navy-800/60">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">{e.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{formatShort(e.exam_date)}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                      days <= 7 ? 'bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400' : 'bg-ice-100 text-ice-700 dark:bg-ice-500/15 dark:text-ice-300'
                    }`}>
                      {days === 0 ? 'Today' : `${days}d`}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Subject progress */}
      <div className="card p-6 animate-fade-up">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-semibold text-slate-900 dark:text-white">Progress by subject</h3>
          <Link to="/app/subjects" className="flex items-center text-sm font-medium text-ice-600 hover:underline dark:text-ice-400">
            Manage subjects <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        {stats.subjectProgress.length === 0 ? (
          <div className="mt-6 flex flex-col items-center gap-3 py-6 text-center">
            <Sparkles className="h-10 w-10 text-slate-300 dark:text-navy-700" />
            <p className="text-sm text-slate-500 dark:text-slate-400">Add subjects to see your progress here.</p>
            <Link to="/app/subjects" className="btn-primary !py-2 !text-xs">Add subjects</Link>
          </div>
        ) : (
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.subjectProgress} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-navy-800" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13 }} />
                <Bar dataKey="done" name="Completed" fill="#0286c4" radius={[6, 6, 0, 0]} maxBarSize={40} />
                <Bar dataKey="total" name="Total topics" fill="#b9ebfd" radius={[6, 6, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
