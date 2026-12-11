import React, { useState } from 'react';
import {
  ShieldCheck,
  Activity,
  Radio,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import {
  AuthUser,
  DEMO_OPERATOR,
  signInOperator
} from '../services/auth';
import { AegisLogo } from './landing/AegisLogo';

interface LoginPageProps {
  onLoginSuccess: (user: AuthUser) => void;
  onBackHome?: () => void;
}

const CAPABILITIES = [
  {
    icon: Activity,
    title: 'SciML PINN Prognostics',
    description: 'Physics-informed gate-oxide degradation tracking & Newton-Raphson RUL estimation.',
    accent: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/25'
  },
  {
    icon: ShieldCheck,
    title: 'RAG Safety Interlocks',
    description: 'NASA-HDBK-4002A & ECSS-Q-ST-60-15C grounded autonomous DVFS mitigation.',
    accent: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25'
  },
  {
    icon: Radio,
    title: 'S-Band Telemetry Link',
    description: 'Live NOAA GOES proton flux monitoring and resilient ground-station downlink.',
    accent: 'text-blue-400 bg-blue-500/10 border-blue-500/25'
  }
];

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, onBackHome }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const completeSignIn = (targetEmail: string, targetPassword: string) => {
    setError(null);
    setIsSubmitting(true);

    window.setTimeout(() => {
      try {
        const user = signInOperator(targetEmail, targetPassword, rememberMe);
        onLoginSuccess(user);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to sign in.');
        setIsSubmitting(false);
      }
    }, 180);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    completeSignIn(email, password);
  };

  const handleDemoSignIn = () => {
    setEmail(DEMO_OPERATOR.email);
    setPassword(DEMO_OPERATOR.password);
    completeSignIn(DEMO_OPERATOR.email, DEMO_OPERATOR.password);
  };

  return (
    <div className="min-h-screen bg-[#030712] bg-starfield bg-grid-subtle text-slate-100 flex flex-col justify-between relative overflow-hidden selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Ambient backdrop glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-32 w-[480px] h-[480px] rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute -bottom-48 -right-32 w-[520px] h-[520px] rounded-full bg-blue-600/10 blur-[140px]" />
      </div>

      {/* Minimal Top Bar */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-6 pt-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <AegisLogo className="w-10 h-10" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-orbitron font-bold text-sm sm:text-base tracking-[0.14em] text-white">
                MISSION AEGIS
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950/90 text-cyan-300 border border-cyan-700/50 font-mono">
                SAT-M1
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-space">
              Predict. Protect. Prolong. &middot; Mission Operations
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {onBackHome && (
            <button
              type="button"
              onClick={onBackHome}
              className="px-3 py-1.5 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-space text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Mission Overview</span>
            </button>
          )}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/75 border border-slate-800/90 text-[11px] font-mono text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>TELEMETRY GATEWAY ONLINE</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-6 py-10 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Showcase Column */}
          <section className="lg:col-span-6 flex flex-col gap-6">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-xs font-mono text-cyan-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Autonomous Spacecraft FDIR Console</span>
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-[1.15]">
                Physics-informed reliability for{' '}
                <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-blue-400 bg-clip-text text-transparent">
                  orbital operations
                </span>
              </h1>
              <p className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-xl">
                Monitor live solar proton events, predict MOS gate-oxide Remaining Useful Life, and supervise standards-grounded autonomous mitigation from a unified flight console.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-1">
              {CAPABILITIES.map(item => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-3.5 rounded-2xl bg-slate-900/55 border border-slate-800/80 hover:border-cyan-500/35 transition-colors flex items-start gap-3.5 backdrop-blur-md"
                  >
                    <div className={`p-2.5 rounded-xl border shrink-0 ${item.accent}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold text-slate-100">
                        {item.title}
                      </h2>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Right Auth Card Column */}
          <section className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="w-full max-w-md rounded-3xl glass-panel-elevated p-6 sm:p-8 shadow-2xl">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white tracking-tight">
                    Operator Sign In
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Authenticate to launch the Sat - M1 Mission Control Dashboard.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800 text-[10px] font-mono text-cyan-300 shrink-0">
                  /login
                </span>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-5 p-3 rounded-xl bg-red-950/60 border border-red-500/50 text-xs text-red-200 flex items-start gap-2.5 animate-fade-in"
                >
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="space-y-1.5">
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Operator Email or Callsign
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="username"
                      value={email}
                      onChange={e => {
                        setEmail(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder={DEMO_OPERATOR.email}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Access Key
                    </label>
                    <span className="text-[11px] font-mono text-slate-500">
                      Min 4 chars
                    </span>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={e => {
                        setPassword(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Enter mission access key"
                      className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(prev => !prev)}
                      aria-label={showPassword ? 'Hide access key' : 'Show access key'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-200 transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={e => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-cyan-500 focus:ring-cyan-500/30 focus:ring-offset-0"
                    />
                    <span>Keep session active</span>
                  </label>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>TLS Console</span>
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
                >
                  <span>{isSubmitting ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-800/90" />
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                  Quick Access
                </span>
                <div className="h-px flex-1 bg-slate-800/90" />
              </div>

              <button
                type="button"
                onClick={handleDemoSignIn}
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900/90 hover:bg-slate-800/90 border border-slate-700/80 hover:border-cyan-500/40 text-slate-200 text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span>Demo Sign-In as Flight Director</span>
              </button>

              <div className="mt-4 p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 text-[11px] font-mono text-slate-400 flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Demo ID:</span>
                  <span className="text-slate-200">{DEMO_OPERATOR.email}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Key:</span>
                  <span className="text-slate-200">{DEMO_OPERATOR.password}</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto px-6 pb-6 pt-2 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-slate-500">
        <span>Satellite Reliability AI &middot; SciML PINN + RUL Console</span>
        <span>NASA-HDBK-4002A &middot; ECSS-Q-ST-60-15C</span>
      </footer>
    </div>
  );
};
