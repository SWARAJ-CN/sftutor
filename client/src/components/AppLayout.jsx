import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useJourney } from '../context/JourneyContext';
import { initials } from '../lib/format';
import { themeFor } from '../lib/themes';
import {
  CheckCircle,
  ChevronRight,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  RouteIcon,
  X,
} from './Icons';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/journey', label: 'My Journey', icon: RouteIcon, end: false },
];

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-sm font-black text-white shadow-lg shadow-indigo-500/25">
        DJ
      </div>
      <div className="leading-tight">
        <p className="text-[15px] font-bold tracking-tight text-white">DevJourney</p>
        <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-500">
          Learn · Build · Grow
        </p>
      </div>
    </div>
  );
}

function SidebarContent({ onNavigate }) {
  const { user, logout } = useAuth();
  const { folders, summary } = useJourney();
  const avatar = themeFor(user?.avatarColor);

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
                    ? 'bg-white/[0.07] text-white shadow-sm shadow-black/20'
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

      <div className="mt-7 flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between px-5 pb-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">
            Learning path
          </p>
          {summary && (
            <span className="text-[10px] font-semibold text-zinc-500">
              {summary.completedLessons}/{summary.totalLessons}
            </span>
          )}
        </div>

        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {folders.map((folder, index) => {
            const theme = themeFor(folder.color);
            return (
              <NavLink
                key={folder._id}
                to={`/folder/${folder._id}`}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `group flex items-start gap-3 rounded-xl px-3 py-2.5 transition ${
                    isActive ? 'bg-white/[0.06]' : 'hover:bg-white/[0.04]'
                  }`
                }
              >
                <div
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-xs ${theme.gradient}`}
                >
                  <span>{folder.icon || index + 1}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p
                      className={`truncate text-[13px] font-medium ${
                        folder.locked ? 'text-zinc-500' : 'text-zinc-300 group-hover:text-white'
                      }`}
                    >
                      {folder.title}
                    </p>
                    {folder.completed && (
                      <CheckCircle size={12} className="shrink-0 text-emerald-400" />
                    )}
                    {folder.locked && <Lock size={11} className="shrink-0 text-zinc-600" />}
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className={`h-full rounded-full ${theme.bar}`}
                        style={{ width: `${folder.locked ? 0 : folder.percent}%` }}
                      />
                    </div>
                    <span className="text-[9px] font-semibold tabular-nums text-zinc-600">
                      {folder.locked ? '—' : `${folder.percent}%`}
                    </span>
                  </div>
                </div>
              </NavLink>
            );
          })}

          {folders.length === 0 && (
            <p className="px-3 py-4 text-xs leading-relaxed text-zinc-600">
              No folders yet. Your mentor will add the first part soon.
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-white/5 p-3">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xs font-bold text-white ${avatar.gradient}`}
          >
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

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#08080f] text-zinc-100">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-white/[0.06] bg-[#0b0b14] lg:flex">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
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

      <div className="lg:pl-72">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.06] bg-[#08080f]/90 px-4 py-3 backdrop-blur-xl lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2 text-zinc-300"
          >
            <Menu size={18} />
          </button>
          <Brand />
          <NavLink
            to="/journey"
            className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2 text-zinc-300"
          >
            <ChevronRight size={18} />
          </NavLink>
        </header>

        <main className="relative mx-auto min-h-screen w-full max-w-[1200px] px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-10">
          <div className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-80 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(99,102,241,0.12),transparent_70%)]" />
          <div className="relative z-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
