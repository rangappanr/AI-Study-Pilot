import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, Loader2 } from 'lucide-react';
import Logo from '@/components/Logo';
import { supabase } from '@/lib/supabase';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (err) setError(err.message);
    else setSent(true);
    setBusy(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ice-50 px-4 dark:bg-navy-950">
      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-8 flex justify-center"><Link to="/"><Logo size="lg" /></Link></div>
        <div className="card p-8">
          {sent ? (
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-ice-500/10">
                <KeyRound className="h-6 w-6 text-ice-600" />
              </div>
              <h1 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">Check your inbox</h1>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                If an account exists for <strong>{email}</strong>, we've sent a link to reset your password.
              </p>
              <Link to="/login" className="btn-secondary mt-6 w-full !py-3">Back to log in</Link>
            </div>
          ) : (
            <>
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Reset your password</h1>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Enter your email and we'll send you a reset link.
              </p>
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="email" className="label">Email</label>
                  <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                    className="input" placeholder="you@college.edu" autoComplete="email" />
                </div>
                {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">{error}</p>}
                <button type="submit" disabled={busy} className="btn-primary w-full !py-3">
                  {busy ? 'Sending…' : 'Send reset link'}
                </button>
              </form>
              <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
                Remembered it?{' '}
                <Link to="/login" className="font-semibold text-ice-600 hover:underline dark:text-ice-400">Log in</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
