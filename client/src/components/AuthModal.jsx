import { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { supabase } from '../lib/supabase.js';

export default function AuthModal({ onClose }) {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    setIsLoading(true);

    const result = mode === 'signin'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });

    setIsLoading(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }

    if (mode === 'signup' && !result.data.session) {
      setMessage('Check your email to confirm your account, then come back to sign in.');
      return;
    }

    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl sm:p-9" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <div className="mb-7 flex items-start justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-forest">Welcome to Marketly</p>
            <h2 id="auth-title" className="font-serif text-3xl font-semibold text-ink">
              {mode === 'signin' ? 'Good to see you.' : 'Join the community.'}
            </h2>
          </div>
          <button type="button" className="rounded-full p-2 text-slate-500 hover:bg-slate-100" onClick={onClose} aria-label="Close sign in">
            <X size={20} />
          </button>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="form-label">
            Email address
            <input className="form-input" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className="form-label">
            Password
            <input className="form-input" type="password" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} minLength="6" required value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
          {message && <p className="text-sm text-forest" role="status">{message}</p>}
          <button className="button-primary w-full" type="submit" disabled={isLoading}>
            {isLoading ? 'One moment…' : mode === 'signin' ? 'Sign in' : 'Create account'}
            {!isLoading && <ArrowRight size={17} />}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          {mode === 'signin' ? 'New around here?' : 'Already have an account?'}{' '}
          <button type="button" className="font-semibold text-forest hover:underline" onClick={() => {
            setMode(mode === 'signin' ? 'signup' : 'signin');
            setError('');
            setMessage('');
          }}>
            {mode === 'signin' ? 'Create an account' : 'Sign in'}
          </button>
        </p>
      </section>
    </div>
  );
}
