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
    <div className="min-h-screen bg-gradient-to-br from-blush-100 via-pista-50 to-pista-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 bg-white rounded-3xl shadow-2xl shadow-pista-900/10 border border-pista-200/80 overflow-hidden">
        {/* Brand Panel: Pista Green & Soft Blush */}
        <div className="bg-gradient-to-br from-pista-700 via-pista-600 to-blush-400 text-white p-8 md:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-blush-200/25 blur-2xl pointer-events-none" />
          <div className="absolute -left-12 -bottom-12 w-48 h-48 rounded-full bg-pista-200/20 blur-2xl pointer-events-none" />

          <div className="relative">
            <div className="inline-flex items-center gap-2 bg-blush-100/25 backdrop-blur px-3.5 py-1.5 rounded-full text-sm font-medium mb-6 border border-blush-100/40">
              <Ticket className="w-4 h-4 text-blush-100" />
              <span>EventHub Ticketing</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight mb-3 leading-tight">
              Discover &amp; book live experiences effortlessly.
            </h1>
            <p className="text-pista-50/95 text-sm leading-relaxed">
              Browse curated concerts, tech conferences, sports finals, and theatre shows. Reserve
              seats instantly and download your digital passes.
            </p>
          </div>

          <div className="relative mt-8 space-y-3 text-sm text-white/95">
            <div className="flex items-center gap-2.5">
              <CalendarDays className="w-4 h-4 text-blush-100 shrink-0" />
              <span>Real-time seat availability &amp; instant e-ticket pass</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-blush-100 shrink-0" />
              <span>Hassle-free cancellation before event start</span>
            </div>

            <div className="mt-6 pt-5 border-t border-white/25">
              <p className="text-xs uppercase tracking-wider text-blush-100 font-semibold mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Demo Admin Access
              </p>
              <p className="text-xs text-white/90 mb-2.5">
                Email: <code className="bg-pista-900/35 px-1.5 py-0.5 rounded">admin@eventhub.com</code>
                {' · '}
                Pass: <code className="bg-pista-900/35 px-1.5 py-0.5 rounded">Admin@1234</code>
              </p>
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="text-xs font-semibold bg-blush-50 text-pista-800 hover:bg-white px-3.5 py-1.5 rounded-lg transition shadow-sm"
              >
                Use Demo Admin Credentials
              </button>
            </div>
          </div>
        </div>

        {/* Form Panel */}
        <div className="p-8 md:p-10 flex flex-col justify-center bg-white">
          <div className="flex rounded-xl bg-pista-50 p-1 mb-6 border border-pista-100">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition ${
                mode === 'login'
                  ? 'bg-white text-pista-900 shadow-sm border border-blush-200'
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
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition ${
                mode === 'register'
                  ? 'bg-white text-pista-900 shadow-sm border border-blush-200'
                  : 'text-pista-700 hover:text-pista-950'
              }`}
            >
              Create Account
            </button>
          </div>

          <h2 className="text-xl font-bold text-pista-950 mb-1">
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
              className="mb-4 rounded-xl bg-blush-50 border border-blush-200 px-3.5 py-2.5 text-sm text-blush-700"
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
                  <UserIcon className="w-4 h-4 text-pista-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full pl-9 pr-3 py-2 border border-pista-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pista-500 focus:border-pista-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-sm font-medium text-pista-900 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-pista-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-3 py-2 border border-pista-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pista-500 focus:border-pista-500"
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
                <Lock className="w-4 h-4 text-pista-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-9 pr-3 py-2 border border-pista-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pista-500 focus:border-pista-500"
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
                    className="mt-2 w-full px-3 py-2 border border-pista-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pista-500"
                  />
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-to-r from-pista-600 to-pista-500 hover:from-pista-700 hover:to-pista-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm transition shadow-sm"
            >
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
