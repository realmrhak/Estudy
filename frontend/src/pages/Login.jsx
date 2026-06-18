import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { apiError } from '../api/client';
import Logo from '../components/Logo';
import PasswordInput from '../components/PasswordInput';
import TextField from '../components/TextField';
import Spinner from '../components/Spinner';
import { validateLogin } from '../utils/validation';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const setField = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const v = validateLogin(form);
    setErrors(v);
    if (Object.keys(v).length > 0) return;

    setBusy(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      const dest = loc.state?.from?.pathname || (user.role === 'admin' ? '/admin' : '/app/dashboard');
      nav(dest, { replace: true });
    } catch (err) {
      toast.error(apiError(err, 'Login failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2 animate-fade-in bg-canvas">
      <div
        className="relative p-12 hidden md:flex flex-col overflow-hidden text-white"
        style={{ backgroundImage: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 50%, #BE185D 100%)' }}
      >
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 animate-pulse-soft" />
        <div className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-white/10 animate-pulse-soft" />
        <Logo light size={20} />
        <div className="my-auto relative z-10">
          <h1 className="font-display font-extrabold text-white text-4xl leading-tight">
            Welcome back to your <span className="text-amber-300">smart learning</span> journey
          </h1>
          <p className="text-white/70 mt-4 max-w-sm leading-relaxed">
            Pick up right where you left off. Your streak, leaderboard rank, and progress
            are waiting.
          </p>
          <div className="grid grid-cols-3 gap-3 mt-8 max-w-sm stagger">
            {[
              ['10K+', 'Questions'],
              ['6', 'Categories'],
              ['Live', 'Multiplayer'],
            ].map(([v, l]) => (
              <div key={l} className="text-center p-3 rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm">
                <div className="font-display font-extrabold text-white text-xl">{v}</div>
                <div className="text-[10px] text-white/60 mt-1 uppercase tracking-wide">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="text-[11px] text-white/60 relative">© Estudy · GCUF FYP</div>
      </div>

      <div className="bg-white p-8 md:p-12 flex flex-col justify-center">
        <div className="md:hidden mb-6"><Logo /></div>
        <div className="max-w-sm w-full mx-auto">
          <h2 className="font-display font-extrabold text-2xl">Sign in</h2>
          <p className="text-ink-muted text-sm mt-1">
            New here?{' '}
            <Link to="/register" className="text-primary font-semibold hover:underline">
              Create an account
            </Link>
          </p>

          <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
            <TextField
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              error={errors.email}
              required
            />
            <PasswordInput
              label="Password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setField('password', e.target.value)}
              error={errors.password}
              required
            />
            <button disabled={busy} className="btn-primary w-full">
              {busy ? <Spinner className="mr-1" /> : null}
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 p-3.5 rounded-xl bg-canvas border border-black/5 text-[12px] text-ink-muted">
            <div className="font-semibold text-ink mb-1.5">Demo accounts:</div>
            <div>Student — student@estudy.app · student123</div>
            <div>Admin — admin@estudy.app · admin123</div>
          </div>
        </div>
      </div>
    </div>
  );
}
