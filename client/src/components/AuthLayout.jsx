import { useState } from 'react';
import { assets } from '../assets/assets';
import { CheckCircle, Eye, EyeOff, GraduationCap } from './Icons';

export function AuthInput({
  icon: Icon,
  type = 'text',
  value,
  onChange,
  placeholder,
  label,
  autoComplete,
  name,
  required = true,
}) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword && visible ? 'text' : type;

  return (
    <label className="block">
      {label && (
        <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          {label}
        </span>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            size={17}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
          />
        )}
        <input
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          className="w-full rounded-xl border border-white/[0.08] bg-white/[0.035] py-3 pl-10 pr-11 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition focus:border-indigo-400/50 focus:bg-white/[0.05] focus:ring-2 focus:ring-indigo-500/15"
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-500 transition hover:text-zinc-300"
            tabIndex={-1}
            aria-label={visible ? 'Hide password' : 'Show password'}
          >
            {visible ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
    </label>
  );
}

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-[#07070d] text-zinc-100 lg:grid lg:grid-cols-[1.08fr_1fr]">
      {/* Illustration panel */}
      <div className="relative hidden overflow-hidden lg:block">
        <img
          src={assets.login_image}
          alt="Students learning together"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-[#07070d] via-[#07070d]/65 to-indigo-950/40" />
        <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_20%_10%,rgba(99,102,241,0.28),transparent_60%)]" />

        <div className="relative z-10 flex h-full flex-col justify-between p-12 xl:p-16">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-sm font-black text-white shadow-lg shadow-indigo-500/30">
              DJ
            </div>
            <div>
              <p className="text-base font-bold tracking-tight">DevJourney</p>
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500">
                Learning Management
              </p>
            </div>
          </div>

          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold text-indigo-300">
              <GraduationCap size={14} /> Your developer roadmap, in one place
            </div>
            <h2 className="text-4xl font-bold leading-[1.15] tracking-tight xl:text-[2.9rem]">
              Turn curiosity into
              <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
                {' '}
                real developer skills.
              </span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-400">
              Follow a structured path, watch curated tutorials, and unlock each part by
              finishing the one before it. Your progress is tracked automatically.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                'Sequential, locked learning parts',
                'Watch progress saved automatically',
                'Curated YouTube tutorials',
                'Clear progress for you and your mentor',
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5 text-xs text-zinc-300 backdrop-blur"
                >
                  <CheckCircle size={15} className="shrink-0 text-emerald-400" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-zinc-500">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Built for focused, self-paced learning
          </div>
        </div>
      </div>

      {/* Form panel */}
      <div className="relative flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_45%_at_70%_0%,rgba(139,92,246,0.1),transparent_70%)]" />
        <div className="relative w-full max-w-[420px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-sm font-black text-white">
              DJ
            </div>
            <div>
              <p className="text-sm font-bold">DevJourney</p>
              <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                Learning Management
              </p>
            </div>
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-[1.7rem]">{title}</h1>
          <p className="mt-1.5 text-sm text-zinc-400">{subtitle}</p>

          <div className="mt-7">{children}</div>

          {footer && <div className="mt-6 text-center text-sm text-zinc-500">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
