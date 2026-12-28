import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import Logo from '@/components/Logo';
import { supabase } from '@/lib/supabase';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    const { error: err } = await supabase.auth.updateUser({ password });
    if (err) setError(err.message);
    else setDone(true);
    setBusy(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ice-50 px-4 dark:bg-navy-950">
      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-8 flex justify-center"><Link to="/"><Logo size="lg" /></Link></div>
        <div className="card p-8">
          {done ? (
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-ice-500/10">
                <CheckCircle2 className="h-6 w-6 text-ice-600" />
              </div>
              <h1 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">Password updated</h1>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Your new password is ready to use.</p>
              <Link to="/login" className="btn-primary mt-6 w-full !py-3">Log in</Link>
            </div>
          ) : (
            <>
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Choose a new password</h1>
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="newpass" className="label">New password</label>
                  <input id="newpass" type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                    className="input" placeholder="At least 8 characters" autoComplete="new-password" />
                </div>
                <div>
                  <label htmlFor="confirm" className="label">Confirm password</label>
                  <input id="confirm" type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)}
                    className="input" placeholder="Repeat your password" autoComplete="new-password" />
                </div>
                {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">{error}</p>}
                <button type="submit" disabled={busy} className="btn-primary w-full !py-3">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {busy ? 'Updating…' : 'Update password'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
