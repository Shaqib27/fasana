'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Footer from '@/components/layout/Footer';  // ← added

import {
  Feather, ArrowRight, Shield, Eye, Heart, Zap,
  Sparkles, X, LogIn, UserPlus, LogOut, User, RefreshCw, Mail, Lock
} from 'lucide-react';

/* ─────────────────────────────────────────
   LOGIN MODAL
───────────────────────────────────────── */
function LoginModal({ onClose, onSwitchToSignup }: { onClose: () => void; onSwitchToSignup: () => void }) {
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login({ email, password });
      onClose();
    } catch {
      setError('Invalid email or password. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div
        className="relative w-full max-w-md rounded-3xl border border-violet-500/20 bg-[#0a0814] shadow-2xl shadow-violet-950/50 overflow-hidden"
        style={{ animation: 'modal-in 0.25s cubic-bezier(0.34,1.56,0.64,1) both' }}
      >
        <div className="h-1 w-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500" />
        <div className="p-8">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 w-8 h-8 rounded-full flex items-center justify-center text-ghost-500 hover:text-ghost-200 hover:bg-white/10 transition-all"
          >
            <X size={16} />
          </button>

          <div className="mb-6 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-violet-500/15 border border-violet-500/25 mb-4">
              <LogIn size={24} className="text-violet-400" />
            </div>
            <h2 className="font-display text-2xl font-bold text-ghost-100 mb-1">Welcome back</h2>
            <p className="text-ghost-500 text-sm">Sign in to continue sharing your thoughts</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3 mb-6">
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ghost-500" />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-ghost-100 placeholder-ghost-600 text-sm focus:outline-none focus:border-violet-500/50 focus:bg-white/8 transition-all"
              />
            </div>
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ghost-500" />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-ghost-100 placeholder-ghost-600 text-sm focus:outline-none focus:border-violet-500/50 transition-all"
              />
            </div>
            {error && <p className="text-red-400 text-xs px-1">{error}</p>}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white font-semibold text-sm transition-all shadow-lg shadow-violet-900/40"
            >
              {isLoading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-ghost-500 text-sm">
            No account yet?{' '}
            <button onClick={onSwitchToSignup} className="text-violet-400 hover:underline font-medium">
              Create one
            </button>
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes modal-in {
          from { opacity: 0; transform: scale(0.92) translateY(16px); }
          to   { opacity: 1; transform: scale(1)    translateY(0);    }
        }
      `}</style>
    </div>
  );
}

/* ─────────────────────────────────────────
   SIGNUP MODAL
───────────────────────────────────────── */
function SignupModal({ onClose, onSwitchToLogin }: { onClose: () => void; onSwitchToLogin: () => void }) {
  const { signup, isLoading } = useAuth();
  const [step, setStep] = useState<'form' | 'creating'>('form');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setStep('creating');
    try {
      await signup({ email, password });
      onClose();
    } catch (err: any) {
      setStep('form');
      const detail = err?.response?.data?.detail;
      setError(detail === 'Email already exists'
        ? 'An account with this email already exists. Try logging in.'
        : 'Could not create account. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div
        className="relative w-full max-w-md rounded-3xl border border-violet-500/20 bg-[#0a0814] shadow-2xl shadow-violet-950/50 overflow-hidden"
        style={{ animation: 'modal-in 0.25s cubic-bezier(0.34,1.56,0.64,1) both' }}
      >
        <div className="h-1 w-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500" />
        <div className="p-8">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 w-8 h-8 rounded-full flex items-center justify-center text-ghost-500 hover:text-ghost-200 hover:bg-white/10 transition-all"
          >
            <X size={16} />
          </button>

          {step === 'form' && (
            <>
              <div className="mb-6 text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-violet-500/15 border border-violet-500/25 mb-4">
                  <UserPlus size={24} className="text-violet-400" />
                </div>
                <h2 className="font-display text-2xl font-bold text-ghost-100 mb-1">Create account</h2>
                <p className="text-ghost-500 text-sm">Join thousands sharing their truths anonymously</p>
              </div>

              <form onSubmit={handleSignup} className="space-y-3 mb-6">
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ghost-500" />
                  <input
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-ghost-100 placeholder-ghost-600 text-sm focus:outline-none focus:border-violet-500/50 transition-all"
                  />
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ghost-500" />
                  <input
                    type="password"
                    placeholder="Password (min 6 characters)"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-ghost-100 placeholder-ghost-600 text-sm focus:outline-none focus:border-violet-500/50 transition-all"
                  />
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ghost-500" />
                  <input
                    type="password"
                    placeholder="Confirm password"
                    value={confirm}
                    onChange={e => setConfirm(e.target.value)}
                    required
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-ghost-100 placeholder-ghost-600 text-sm focus:outline-none focus:border-violet-500/50 transition-all"
                  />
                </div>
                {error && <p className="text-red-400 text-xs px-1">{error}</p>}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white font-semibold text-sm transition-all shadow-lg shadow-violet-900/40"
                >
                  {isLoading ? 'Creating…' : 'Create Account'}
                </button>
              </form>

              <p className="text-center text-ghost-500 text-sm">
                Already have an account?{' '}
                <button onClick={onSwitchToLogin} className="text-violet-400 hover:underline font-medium">
                  Sign in
                </button>
              </p>
            </>
          )}

          {step === 'creating' && (
            <div className="py-8 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-violet-500/15 border border-violet-500/25 mb-6">
                <RefreshCw size={24} className="text-violet-400 animate-spin" />
              </div>
              <h3 className="font-display text-xl font-bold text-ghost-100 mb-2">Creating your account…</h3>
              <p className="text-ghost-500 text-sm">Just a moment</p>
              <div className="mt-6 flex justify-center gap-1.5">
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full bg-violet-500"
                    style={{ animation: `bounce 0.8s ${i * 0.15}s ease-in-out infinite alternate` }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes modal-in {
          from { opacity: 0; transform: scale(0.92) translateY(16px); }
          to   { opacity: 1; transform: scale(1)    translateY(0);    }
        }
        @keyframes bounce {
          from { transform: translateY(0);    opacity: 0.4; }
          to   { transform: translateY(-8px); opacity: 1;   }
        }
      `}</style>
    </div>
  );
}

/* ─────────────────────────────────────────
   MAIN LANDING PAGE
───────────────────────────────────────── */
export default function LandingPage() {
  const { user, logout } = useAuth();
  const [modal, setModal] = useState<'login' | 'signup' | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {modal === 'login' && (
        <LoginModal
          onClose={() => setModal(null)}
          onSwitchToSignup={() => setModal('signup')}
        />
      )}
      {modal === 'signup' && (
        <SignupModal
          onClose={() => setModal(null)}
          onSwitchToLogin={() => setModal('login')}
        />
      )}

      {/* ── top-right auth bar ── */}
      {mounted && (
        <div className="fixed top-5 right-5 z-40 flex items-center gap-2">
          {user ? (
            <>
              <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full glass border border-violet-500/20 text-sm text-ghost-300">
                <User size={13} className="text-violet-400" />
                <span className="text-violet-400 font-medium">{user.anonymous_name}</span>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-ghost-400 hover:text-ghost-200 text-sm font-medium transition-all"
              >
                <LogOut size={14} />
                <span className="hidden sm:inline">Leave</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setModal('login')}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-ghost-300 hover:text-ghost-100 text-sm font-medium transition-all"
              >
                <LogIn size={14} />
                Log In
              </button>
              <button
                onClick={() => setModal('signup')}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-all shadow-lg shadow-violet-900/40"
              >
                <UserPlus size={14} />
                <span>Sign Up</span>
              </button>
            </>
          )}
        </div>
      )}

      {/* ── hero ── */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 py-20">
        <div className="animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-300 text-sm mb-8">
            <Shield size={14} />
            <span>100% anonymous</span>
          </div>

          <h1 className="font-display text-6xl md:text-8xl font-bold leading-none mb-6">
            <span className="gradient-text">Speak</span>
            <br />
            <span className="text-ghost-200">freely.</span>
          </h1>

          <p className="text-ghost-400 text-lg md:text-xl max-w-lg mx-auto mb-10 leading-relaxed">
            A sanctuary for your unspoken thoughts. Share confessions, lessons learned,
            and honest feelings — without revealing who you are.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/feed"
              className="group inline-flex items-center gap-2 px-8 py-4 bg-violet-600 hover:bg-violet-500 rounded-2xl text-white font-medium transition-all duration-200 shadow-lg shadow-violet-900/40 hover:shadow-violet-900/60"
            >
              Start Reading
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>

            {user ? (
              <Link
                href="/create"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-ghost-200 font-medium transition-all"
              >
                <Feather size={16} />
                Share a Thought
              </Link>
            ) : (
              <button
                onClick={() => setModal('signup')}
                className="inline-flex items-center gap-2 px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-violet-500/30 rounded-2xl text-ghost-200 font-medium transition-all"
              >
                <Feather size={16} />
                Share a Thought
              </button>
            )}
          </div>

          {user && (
            <p className="mt-6 text-ghost-500 text-sm">
              You are{' '}
              <span className="text-violet-400 font-medium">{user.anonymous_name}</span>
            </p>
          )}
        </div>

        {/* ── feature cards ── */}
        <div className="mt-24 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl w-full">
          {[
            {
              icon: Eye,
              title: 'Truly Anonymous',
              desc: "No name, email, or phone. Just a generated alias that's yours alone.",
            },
            {
              icon: Heart,
              title: 'Human Connection',
              desc: 'React, comment, and relate to stories from souls around the world.',
            },
            {
              icon: Zap,
              title: 'Safe Space',
              desc: 'AI moderation keeps the community respectful and free from harm.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="post-card rounded-2xl p-6 text-left">
              <div className="w-10 h-10 rounded-xl bg-violet-500/15 flex items-center justify-center mb-4">
                <Icon size={20} className="text-violet-400" />
              </div>
              <h3 className="font-semibold text-ghost-200 mb-2">{title}</h3>
              <p className="text-ghost-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        {/* ── bottom CTA for guests ── */}
        {mounted && !user && (
          <div className="mt-16 post-card rounded-3xl p-8 max-w-xl w-full text-center border-violet-500/20">
            <Sparkles size={28} className="text-violet-400 mx-auto mb-3" />
            <h3 className="font-display text-xl font-semibold text-ghost-100 mb-2">
              Ready to whisper?
            </h3>
            <p className="text-ghost-500 text-sm mb-5">
              Join thousands sharing their truths. It takes two seconds.
            </p>
            <button
              onClick={() => setModal('signup')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-500 rounded-xl text-white font-medium transition-all shadow-lg shadow-violet-900/40"
            >
              <UserPlus size={16} />
              Create Your Identity
            </button>
          </div>
        )}
      </div>

      {/* ── footer — home page only ── */}
      <Footer />
    </div>
  );
}