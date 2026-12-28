import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import Logo from '@/components/Logo';
import DarkModeToggle from '@/components/DarkModeToggle';
import { supabase } from '@/lib/supabase';

export default function Signup() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    const { data, error: err } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (err) {
      setError(err.message);
      setBusy(false);
      return;
    }
    if (data.session) {
      navigate('/onboarding', { replace: true });
      return;
    }
    // Email confirmation enabled: ask user to verify.
    setError('Check your inbox to confirm your email, then log in.');
    setBusy(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10 dark:bg-navy-950">
      <div className="absolute right-4 top-4"><DarkModeToggle /></div>
      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-8 flex justify-center"><Link to="/"><Logo size="lg" /></Link></div>
        <div className="card p-8">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Create your account</h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">Start planning smarter in two minutes.</p>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="name" className="label">Full name</label>
              <input id="name" type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)}
                className="input" placeholder="Ada Lovelace" autoComplete="name" />
            </div>
            <div>
              <label htmlFor="email" className="label">Email</label>
              <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="input" placeholder="you@college.edu" autoComplete="email" />
            </div>
            <div>
              <label htmlFor="password" className="label">Password</label>
              <input id="password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)}
                className="input" placeholder="At least 8 characters" autoComplete="new-password" />
            </div>
            <div>
              <label htmlFor="confirm" className="label">Confirm password</label>
              <input id="confirm" type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)}
                className="input" placeholder="Repeat your password" autoComplete="new-password" />
            </div>
            {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">{error}</p>}
            <button type="submit" disabled={busy} className="btn-primary w-full !py-3">
              <UserPlus className="h-4 w-4" /> {busy ? 'Creating account…' : 'Create account'}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-ice-600 hover:underline dark:text-ice-400">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
