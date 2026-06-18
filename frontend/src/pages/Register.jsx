import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { apiError } from '../api/client';
import Logo from '../components/Logo';
import PasswordInput from '../components/PasswordInput';
import TextField from '../components/TextField';
import Spinner from '../components/Spinner';
import { validateRegister } from '../utils/validation';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const setField = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const v = validateRegister(form);
    setErrors(v);
    if (Object.keys(v).length > 0) return;

    setBusy(true);
    try {
      const user = await register(form);
      toast.success(`Welcome to Estudy, ${user.name}!`);
      nav(user.role === 'admin' ? '/admin' : '/app/dashboard', { replace: true });
    } catch (err) {
      toast.error(apiError(err, 'Registration failed'));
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
            Start a smarter way to <span className="text-amber-300">learn & compete</span>
          </h1>
          <p className="text-white/70 mt-4 max-w-sm leading-relaxed">
            Create an account in seconds and unlock adaptive quizzes, multiplayer matches and
            personalized analytics.
          </p>
        </div>
        <div className="text-[11px] text-white/60 relative">© Estudy · GCUF FYP</div>
      </div>

      <div className="bg-white p-8 md:p-12 flex flex-col justify-center">
        <div className="md:hidden mb-6"><Logo /></div>
        <div className="max-w-sm w-full mx-auto">
          <h2 className="font-display font-extrabold text-2xl">Create account</h2>
          <p className="text-ink-muted text-sm mt-1">
            Already a member?{' '}
            <Link to="/login" className="text-primary font-semibold hover:underline">
              Sign in
            </Link>
          </p>
          <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
            <TextField
              label="Full name"
              autoComplete="name"
              placeholder="Jane Doe"
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              error={errors.name}
              required
            />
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
              autoComplete="new-password"
              placeholder="At least 6 characters"
              value={form.password}
              onChange={(e) => setField('password', e.target.value)}
              error={errors.password}
              hint="Use 6+ characters. Mix letters and numbers for strength."
              required
            />
            <button disabled={busy} className="btn-primary w-full">
              {busy ? <Spinner className="mr-1" /> : null}
              {busy ? 'Creating…' : 'Create account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
