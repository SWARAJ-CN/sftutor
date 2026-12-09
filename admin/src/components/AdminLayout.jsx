import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { initials } from '../lib/format';
import {
  ExternalLink,
  FolderIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  X,
} from './Icons';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/folders', label: 'Folders & Lessons', icon: FolderIcon, end: false },
  { to: '/students', label: 'Students & Progress', icon: Users, end: false },
];

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-sm font-black text-white shadow-lg shadow-indigo-500/25">
        DJ
      </div>
      <div className="leading-tight">
        <div className="flex items-center gap-1.5">
          <p className="text-[15px] font-bold tracking-tight text-white">DevJourney</p>
          <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[8px] font-black uppercase tracking-widest text-indigo-300">
            Admin
          </span>
        </div>
        <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-500">
          Manage the journey
        </p>
      </div>
    </div>
  );
}

function SidebarContent({ onNavigate }) {
  const { user, logout } = useAuth();

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-6 pt-6">
        <Brand />
      </div>

      <nav className="space-y-1 px-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-white/[0.07] text-white'
                    : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={18}
                    className={isActive ? 'text-indigo-400' : 'text-zinc-500 group-hover:text-zinc-300'}
                  />
                  {item.label}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="mx-3 mt-6 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
          Student app
        </p>
        <a
          href="http://localhost:5173"
          target="_blank"
          rel="noreferrer"
          className="mt-1.5 flex items-center justify-between text-[11px] font-medium text-zinc-400 transition hover:text-indigo-300"
        >
          Open student site <ExternalLink size={12} />
        </a>
      </div>

      <div className="flex-1" />

      <div className="border-t border-white/5 p-3">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-xs font-bold text-white">
            {initials(user?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-zinc-200">{user?.name}</p>
            <p className="truncate text-[10px] text-zinc-500">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Sign out"
            className="rounded-lg p-2 text-zinc-500 transition hover:bg-white/[0.06] hover:text-rose-400"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#08080f] text-zinc-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-white/[0.06] bg-[#0b0b14] lg:flex">
        <SidebarContent />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-white/[0.08] bg-[#0b0b14] shadow-2xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-4 z-10 rounded-lg p-2 text-zinc-400 hover:bg-white/[0.06]"
            >
              <X size={18} />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.06] bg-[#08080f]/90 px-4 py-3 backdrop-blur-xl lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2 text-zinc-300"
          >
            <Menu size={18} />
          </button>
          <Brand />
          <div className="w-9" />
        </header>

        <main className="relative mx-auto min-h-screen w-full max-w-[1400px] px-4 pb-16 pt-6 sm:px-6 lg:px-9 lg:pt-9">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(55%_100%_at_50%_0%,rgba(99,102,241,0.1),transparent_70%)]" />
          <div className="relative z-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
