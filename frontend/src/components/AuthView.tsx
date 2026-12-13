import { useState, type FormEvent } from 'react';
import { CalendarDays, Lock, Mail, ShieldCheck, Sparkles, Ticket, User as UserIcon } from 'lucide-react';
import { apiClient, ApiError } from '../api/client';
import type { User } from '../types';

interface AuthViewProps {
  onAuthenticated: (token: string, user: User) => void;
}

export function AuthView({ onAuthenticated }: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminCode, setAdminCode] = useState('');
  const [showAdminCode, setShowAdminCode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response =
        mode === 'login'
          ? await apiClient.login({ email, password })
          : await apiClient.register({
              name,
              email,
              password,
              ...(showAdminCode && adminCode.trim() ? { adminCode: adminCode.trim() } : {}),
            });
      onAuthenticated(response.token, response.user);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to connect to the server.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAdmin = () => {
    setMode('login');
    setEmail('admin@eventhub.com');
    setPassword('Admin@1234');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pista-50 via-[#FCFDFB] to-blush-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 bg-white rounded-[2rem] shadow-soft border border-pista-200/80 overflow-hidden">
        {/* Brand Panel: Soft Editorial Pista-to-Blush Blend */}
        <div className="bg-hero-blend text-pista-950 p-8 md:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-pista-200/60">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/85 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase text-pista-800 mb-6 border border-white shadow-sm">
              <Ticket className="w-4 h-4 text-pista-700" />
              <span>Event Ticket Booking</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight mb-3 leading-[1.08]">
              Your next great evening is{' '}
              <span className="text-blend italic font-semibold">one ticket away.</span>
            </h1>
            <p className="text-pista-900/80 text-sm leading-relaxed">
              Browse curated concerts, tech conferences, sports finals, and theatre shows. Reserve
              seats instantly and keep every booking in one place.
            </p>
          </div>

          <div className="mt-8 space-y-3 text-sm text-pista-900/90">
            <div className="flex items-center gap-2.5">
              <CalendarDays className="w-4 h-4 text-pista-700 shrink-0" />
              <span>Real-time seat availability &amp; printable e-ticket pass</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-blush-600 shrink-0" />
              <span>Hassle-free cancellation before event start</span>
            </div>

            <div className="mt-6 pt-5 border-t border-pista-300/60">
              <p className="text-xs uppercase tracking-wider text-pista-800 font-semibold mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blush-600" />
                Demo Admin Access
              </p>
              <p className="text-xs text-pista-900/85 mb-3">
                Email: <code className="bg-white/80 px-1.5 py-0.5 rounded">admin@eventhub.com</code>
                {' · '}
                Pass: <code className="bg-white/80 px-1.5 py-0.5 rounded">Admin@1234</code>
              </p>
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="text-xs font-semibold bg-white text-pista-900 hover:bg-blush-50 border border-pista-200 px-4 py-2 rounded-full transition shadow-sm"
              >
                Use Demo Admin Credentials
              </button>
            </div>
          </div>
        </div>

        {/* Form Panel */}
        <div className="p-8 md:p-10 flex flex-col justify-center bg-white">
          <div className="flex rounded-full bg-pista-50 p-1 mb-6 border border-pista-200/70">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex-1 py-2 text-sm font-semibold rounded-full transition ${
                mode === 'login'
                  ? 'bg-white text-pista-950 shadow-sm'
                  : 'text-pista-700 hover:text-pista-950'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`flex-1 py-2 text-sm font-semibold rounded-full transition ${
                mode === 'register'
                  ? 'bg-white text-pista-950 shadow-sm'
                  : 'text-pista-700 hover:text-pista-950'
              }`}
            >
              Create Account
            </button>
          </div>

          <h2 className="font-serif text-2xl font-bold text-pista-950 mb-1">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="text-sm text-pista-700/80 mb-6">
            {mode === 'login'
              ? 'Enter your credentials to view upcoming events and bookings.'
              : 'Join EventHub to start booking tickets in seconds.'}
          </p>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-2xl bg-blush-50 border border-blush-200 px-4 py-2.5 text-sm text-blush-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block text-sm font-medium text-pista-900 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-pista-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full pl-10 pr-4 py-2.5 border border-pista-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-pista-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-sm font-medium text-pista-900 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-pista-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 border border-pista-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-pista-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-sm font-medium text-pista-900 mb-1"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-pista-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-10 pr-4 py-2.5 border border-pista-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-pista-500"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowAdminCode((prev) => !prev)}
                  className="text-xs font-medium text-blush-600 hover:text-blush-700"
                >
                  {showAdminCode ? 'Hide admin code' : 'Have an admin registration code?'}
                </button>
                {showAdminCode && (
                  <input
                    type="text"
                    value={adminCode}
                    onChange={(e) => setAdminCode(e.target.value)}
                    placeholder="Admin registration code (optional)"
                    className="mt-2 w-full px-4 py-2 border border-pista-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-pista-500"
                  />
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-pista-700 hover:bg-pista-800 disabled:opacity-60 text-white font-semibold py-2.5 rounded-full text-sm transition shadow-sm"
            >
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
