import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import Logo from '@/components/Logo';
import DarkModeToggle from '@/components/DarkModeToggle';
import { supabase } from '@/lib/supabase';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: { pathname?: string } } };
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) {
      setError(err.message);
      setBusy(false);
      return;
    }
    navigate(location.state?.from?.pathname ?? '/app/dashboard', { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-navy-950">
      <div className="absolute right-4 top-4"><DarkModeToggle /></div>
      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-8 flex justify-center"><Link to="/"><Logo size="lg" /></Link></div>
        <div className="card p-8">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Welcome back</h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">Log in to continue your study plan.</p>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="label">Email</label>
              <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="input" placeholder="you@college.edu" autoComplete="email" />
            </div>
            <div>
              <label htmlFor="password" className="label">Password</label>
              <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                className="input" placeholder="Your password" autoComplete="current-password" />
            </div>
            {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">{error}</p>}
            <button type="submit" disabled={busy} className="btn-primary w-full !py-3">
              <LogIn className="h-4 w-4" /> {busy ? 'Logging in…' : 'Log in'}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            New to StudyPilot?{' '}
            <Link to="/signup" className="font-semibold text-ice-600 hover:underline dark:text-ice-400">Create an account</Link>
          </p>
          <p className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
            Forgot your password?{' '}
            <Link to="/forgot-password" className="font-semibold text-ice-600 hover:underline dark:text-ice-400">Reset it</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
