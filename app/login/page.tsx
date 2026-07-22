'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import type { Metadata } from 'next';

export default function LoginPage() {
  const { login, register } = useAuth();
  const router = useRouter();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [identifierType, setIdentifierType] = useState<'email' | 'phone'>('email');
  const [form, setForm] = useState({
    name: '',
    identifier: '',
    password: '',
    password_confirmation: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field: string, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.identifier, form.password);
      } else {
        await register({
          name: form.name,
          [identifierType]: form.identifier,
          password: form.password,
          password_confirmation: form.password_confirmation,
        });
      }
      router.push('/menu');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-header">
          <Link href="/" className="auth-logo">🍕 Lou&apos;s Pizza</Link>
          <h1>{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
          <p>{mode === 'login' ? 'Sign in to order.' : 'Join to start ordering.'}</p>
        </div>

        {/* Mode toggle */}
        <div className="mode-toggle">
          <button
            className={`mode-btn${mode === 'login' ? ' active' : ''}`}
            onClick={() => { setMode('login'); setError(''); }}
          >Sign In</button>
          <button
            className={`mode-btn${mode === 'signup' ? ' active' : ''}`}
            onClick={() => { setMode('signup'); setError(''); }}
          >Sign Up</button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'signup' && (
            <div className="form-group">
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                type="text"
                placeholder="Louai Merzoug"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                required
              />
            </div>
          )}

          {/* Email / Phone toggle */}
          <div className="form-group">
            <div className="id-toggle">
              <button
                type="button"
                className={`id-btn${identifierType === 'email' ? ' active' : ''}`}
                onClick={() => setIdentifierType('email')}
              >Email</button>
              <button
                type="button"
                className={`id-btn${identifierType === 'phone' ? ' active' : ''}`}
                onClick={() => setIdentifierType('phone')}
              >Phone</button>
            </div>
            <input
              id="identifier"
              type={identifierType === 'email' ? 'email' : 'tel'}
              placeholder={identifierType === 'email' ? 'you@example.com' : '+213 5xx xxx xxx'}
              value={form.identifier}
              onChange={(e) => update('identifier', e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => update('password', e.target.value)}
              required
              minLength={8}
            />
          </div>

          {mode === 'signup' && (
            <div className="form-group">
              <label htmlFor="password_confirmation">Confirm password</label>
              <input
                id="password_confirmation"
                type="password"
                placeholder="••••••••"
                value={form.password_confirmation}
                onChange={(e) => update('password_confirmation', e.target.value)}
                required
              />
            </div>
          )}

          {error && <div className="alert-error">{error}</div>}

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>

      <style>{`
        .auth-page {
          min-height: calc(100vh - 64px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem 1rem;
          background: radial-gradient(ellipse at 50% 30%, rgba(232,67,30,.08) 0%, transparent 60%);
        }
        .auth-card { max-width: 420px; width: 100%; }
        .auth-header { text-align: center; margin-bottom: 1.5rem; }
        .auth-logo { font-size: 1.2rem; font-weight: 800; color: var(--color-accent); margin-bottom: .75rem; display: block; }
        .auth-header h1 { font-size: 1.6rem; }
        .auth-header p { margin-top: .25rem; font-size: .9rem; }
        .mode-toggle { display: flex; border: 1px solid var(--color-border); border-radius: var(--radius-md); overflow: hidden; margin-bottom: 1.5rem; }
        .mode-btn { flex: 1; padding: .6rem; font-weight: 600; font-size: .9rem; background: transparent; color: var(--color-muted); border: none; transition: all var(--transition); }
        .mode-btn.active { background: var(--color-accent); color: #fff; }
        .auth-form { display: flex; flex-direction: column; gap: 1rem; }
        .id-toggle { display: flex; gap: .4rem; margin-bottom: .4rem; }
        .id-btn { padding: .3rem .75rem; border-radius: 999px; border: 1px solid var(--color-border); background: transparent; color: var(--color-muted); font-size: .8rem; font-weight: 500; transition: all var(--transition); }
        .id-btn.active { background: var(--color-accent); color: #fff; border-color: var(--color-accent); }
        .auth-form .btn-full { margin-top: .5rem; padding: .8rem; }
      `}</style>
    </div>
  );
}
