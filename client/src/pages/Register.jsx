import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout, { AuthInput } from '../components/AuthLayout';
import {
  AlertCircle,
  ArrowRight,
  KeyRound,
  Loader2,
  Mail,
  UserIcon,
} from '../components/Icons';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Start your journey"
      subtitle="Create a free account and begin learning in minutes."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-400 hover:text-indigo-300">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3.5 py-3 text-xs text-rose-300">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        <AuthInput
          label="Full name"
          icon={UserIcon}
          name="name"
          value={form.name}
          onChange={update('name')}
          placeholder="Your name"
          autoComplete="name"
        />

        <AuthInput
          label="Email address"
          icon={Mail}
          type="email"
          name="email"
          value={form.email}
          onChange={update('email')}
          placeholder="you@example.com"
          autoComplete="email"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <AuthInput
            label="Password"
            icon={KeyRound}
            type="password"
            name="password"
            value={form.password}
            onChange={update('password')}
            placeholder="Min. 6 characters"
            autoComplete="new-password"
          />
          <AuthInput
            label="Confirm"
            icon={KeyRound}
            type="password"
            name="confirm"
            value={form.confirm}
            onChange={update('confirm')}
            placeholder="Repeat password"
            autoComplete="new-password"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:from-indigo-400 hover:to-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 size={17} /> Creating account…
            </>
          ) : (
            <>
              Create account
              <ArrowRight size={17} className="transition group-hover:translate-x-0.5" />
            </>
          )}
        </button>

        <p className="text-center text-[11px] leading-relaxed text-zinc-600">
          By creating an account you agree to keep learning, one part at a time.
        </p>
      </form>
    </AuthLayout>
  );
}
