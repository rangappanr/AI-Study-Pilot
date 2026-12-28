import { Link } from 'react-router-dom';
import {
  ArrowRight, Brain, CalendarDays, ChartBar, CheckCircle2, Clock, HelpCircle, Sparkles, Target,
  BookOpen, Trophy, Zap,
} from 'lucide-react';
import Logo from '@/components/Logo';
import DarkModeToggle from '@/components/DarkModeToggle';

const FEATURES = [
  {
    icon: Brain,
    title: 'AI Study Plans',
    desc: 'Gemini-powered planning turns your syllabus into a personalized, day-by-day study schedule.',
  },
  {
    icon: BookOpen,
    title: 'Syllabus Manager',
    desc: 'Break every subject into topics, mark progress, and always know exactly what is left to cover.',
  },
  {
    icon: CalendarDays,
    title: 'Exam Countdown',
    desc: 'Exam-aware scheduling automatically prioritizes subjects closest to their exam dates.',
  },
  {
    icon: Target,
    title: 'Daily Targets',
    desc: 'Set a daily study goal and build a streak that keeps you accountable every single day.',
  },
  {
    icon: HelpCircle,
    title: 'Practice Quizzes',
    desc: 'Generate AI quizzes from your own topics and test your knowledge before the real exam.',
  },
  {
    icon: ChartBar,
    title: 'Progress Analytics',
    desc: 'Weekly study summaries, completion charts, and subject-level insights keep you on track.',
  },
];

const HOW_IT_WORKS = [
  { step: '1', title: 'Add your subjects', desc: 'Tell us your course, subjects, difficulty, and exam dates.' },
  { step: '2', title: 'AI builds your plan', desc: 'StudyPilot generates a smart schedule around your available hours.' },
  { step: '3', title: 'Study and track', desc: 'Check off study blocks, log minutes, and watch your progress climb.' },
  { step: '4', title: 'Test yourself', desc: 'Practice with AI quizzes and walk into every exam confident.' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-white dark:bg-navy-950">
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/80 backdrop-blur-lg dark:border-navy-800 dark:bg-navy-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2">
            <DarkModeToggle />
            <Link to="/login" className="hidden sm:inline-flex btn-secondary !py-2">Log in</Link>
            <Link to="/signup" className="btn-primary !py-2">
              Get Started <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 left-1/2 h-96 w-[60rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-ice-200 via-ice-100 to-ice-300 opacity-60 blur-3xl dark:from-ice-900/40 dark:via-navy-900/30 dark:to-ice-900/40" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-20 text-center sm:px-6 sm:pt-28">
          <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-ice-200 bg-ice-50 px-4 py-1.5 text-sm font-medium text-ice-700 dark:border-ice-500/25 dark:bg-ice-500/10 dark:text-ice-300">
            <Sparkles className="h-4 w-4" /> Your Personal AI Study Planner
          </div>
          <h1 className="animate-fade-up delay-75 mx-auto mt-6 max-w-3xl font-display text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-6xl dark:text-white">
            Your Academic Success, <span className="text-gradient">Powered by AI.</span>
          </h1>
          <p className="animate-fade-up delay-150 mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            StudyPilot AI organizes your subjects, breaks down your syllabus, and builds an intelligent study
            schedule around your exams, your energy, and your time — so you stop worrying about what to study and
            start actually learning.
          </p>
          <div className="animate-fade-up delay-200 mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/signup" className="btn-primary !px-7 !py-3 !text-base shadow-glow">
              Get Started — It's Free <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/login" className="btn-secondary !px-7 !py-3 !text-base">Log in</Link>
          </div>
          <div className="animate-fade-up delay-300 mx-auto mt-14 grid max-w-3xl grid-cols-3 gap-4 text-center">
            {[
              { icon: Clock, label: 'Hours planned', value: 'Smartly' },
              { icon: Trophy, label: 'Exam ready', value: 'Always' },
              { icon: Zap, label: 'Setup time', value: '2 min' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="card p-4">
                <Icon className="mx-auto h-5 w-5 text-ice-600 dark:text-ice-400" />
                <p className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">{value}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-slate-100 bg-slate-50 py-20 dark:border-navy-800 dark:bg-navy-900/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              Everything a student needs to plan
            </h2>
            <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
              From syllabus chaos to a clear weekly schedule — StudyPilot handles the planning so you can handle the learning.
            </p>
          </div>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card group p-6 transition hover:-translate-y-1 hover:shadow-lg">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-ice-500/10 to-ice-400/10 ring-1 ring-inset ring-ice-500/15 transition group-hover:from-ice-600 group-hover:to-ice-500">
                  <Icon className="h-5 w-5 text-ice-600 transition group-hover:text-white dark:text-ice-400" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              How it works
            </h2>
            <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">Four steps from overwhelmed to organized.</p>
          </div>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map(({ step, title, desc }) => (
              <div key={step} className="relative card p-6">
                <span className="absolute -top-3.5 left-6 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-ice-600 to-ice-500 font-display text-sm font-bold text-white shadow-md shadow-ice-600/25">
                  {step}
                </span>
                <h3 className="mt-4 font-display font-semibold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="bg-gradient-to-br from-ice-700 via-ice-600 to-ice-500 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                The benefits of AI-powered planning
              </h2>
              <p className="mt-4 text-lg text-ice-100">
                Studies show that students with structured plans retain more and stress less. StudyPilot makes that
                structure automatic.
              </p>
              <Link to="/signup" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-ice-700 shadow-lg transition hover:bg-ice-50 active:scale-[0.98]">
                Start planning free <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <ul className="space-y-4">
              {[
                'Personalized schedules built around your free hours and study pace',
                'Harder subjects automatically get more study time',
                'Exams on the horizon? Your plan reshuffles itself',
                'Daily streaks and weekly summaries keep motivation high',
                'AI quizzes turn passive reading into active recall',
              ].map((b) => (
                <li key={b} className="flex items-start gap-3 rounded-xl bg-white/10 p-4 backdrop-blur-sm">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-white" />
                  <span className="text-sm font-medium leading-relaxed text-white">{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 py-10 dark:border-navy-800">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <Logo size="sm" />
            <p className="text-sm text-slate-500 dark:text-slate-400">
              © {new Date().getFullYear()} StudyPilot AI · Plan Smarter. Study Better. Achieve More.
            </p>
            <div className="flex gap-5 text-sm text-slate-500 dark:text-slate-400">
              <Link to="/login" className="hover:text-slate-800 dark:hover:text-slate-200">Log in</Link>
              <Link to="/signup" className="hover:text-slate-800 dark:hover:text-slate-200">Sign up</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
