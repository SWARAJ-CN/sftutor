import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { formatWatchTime, initials, timeAgo } from '../lib/format';
import { themeFor } from '../lib/themes';
import ProgressBar from '../components/ProgressBar';
import {
  ArrowRight,
  Clock,
  Flame,
  FolderIcon,
  ListVideo,
  Plus,
  RefreshCw,
  TrendingUp,
  Users,
} from '../components/Icons';

function StatCard({ icon: Icon, label, value, hint, accent }) {
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4 sm:p-5">
      <div className="flex items-start justify-between">
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${accent}`}>
          <Icon size={17} />
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-white">{value}</p>
      <p className="mt-0.5 text-[11px] font-medium text-zinc-500">{label}</p>
      {hint && <p className="mt-1.5 text-[10px] text-zinc-600">{hint}</p>}
    </div>
  );
}

export default function Overview() {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api('/admin/overview', { token });
      setData(response);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading && !data) {
    return (
      <div className="animate-pulse space-y-5">
        <div className="h-14 w-72 rounded-xl bg-white/[0.04]" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-32 rounded-2xl bg-white/[0.04]" />
          ))}
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="h-72 rounded-2xl bg-white/[0.04] lg:col-span-2" />
          <div className="h-72 rounded-2xl bg-white/[0.04]" />
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="rounded-2xl border border-rose-500/20 bg-rose-500/[0.06] p-6">
        <p className="text-sm font-semibold text-rose-200">Could not load the dashboard</p>
        <p className="mt-1 text-xs text-rose-300/70">{error}</p>
        <button
          type="button"
          onClick={load}
          className="mt-4 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-zinc-900"
        >
          Try again
        </button>
      </div>
    );
  }

  const totals = data.totals;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-400/80">
            Admin dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-[1.7rem]">
            Overview
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Student activity, completion and lesson performance at a glance.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-[11px] font-semibold text-zinc-300 transition hover:bg-white/[0.06] disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <StatCard
          icon={Users}
          label="Students"
          value={totals.students}
          hint={`${totals.activeToday} active today`}
          accent="bg-indigo-500/10 text-indigo-400"
        />
        <StatCard
          icon={ListVideo}
          label="Lessons published"
          value={totals.lessons}
          hint={`${totals.folders} folders`}
          accent="bg-sky-500/10 text-sky-400"
        />
        <StatCard
          icon={TrendingUp}
          label="Completion rate"
          value={`${totals.completionRate}%`}
          hint="Across all students & lessons"
          accent="bg-emerald-500/10 text-emerald-400"
        />
        <StatCard
          icon={Flame}
          label="Active students today"
          value={totals.activeToday}
          hint={`${formatWatchTime(totals.watchedSeconds)} total watch time`}
          accent="bg-amber-500/10 text-amber-400"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Folder performance */}
        <section className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white">Folder performance</h2>
              <p className="mt-0.5 text-[11px] text-zinc-500">
                Completed lessons per folder across all students
              </p>
            </div>
            <Link
              to="/folders"
              className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-400 hover:text-indigo-300"
            >
              Manage <ArrowRight size={12} />
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {data.folderStats.length === 0 && (
              <div className="rounded-xl border border-dashed border-white/[0.08] px-4 py-10 text-center">
                <FolderIcon size={20} className="mx-auto text-zinc-600" />
                <p className="mt-2 text-xs text-zinc-500">No folders yet. Create the first part.</p>
                <Link
                  to="/folders"
                  className="mt-3 inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-[10px] font-bold text-zinc-900"
                >
                  <Plus size={12} /> New folder
                </Link>
              </div>
            )}

            {data.folderStats.map((folder, index) => {
              const theme = themeFor(folder.color);
              return (
                <div key={folder._id} className="rounded-xl border border-white/[0.05] bg-black/15 p-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-sm ${theme.gradient}`}
                    >
                      {folder.icon || index + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-zinc-200">{folder.title}</p>
                        <span className={`shrink-0 text-[10px] font-bold ${theme.text}`}>
                          {folder.completionRate}%
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <ProgressBar percent={folder.completionRate} barClassName={theme.bar} />
                        <span className="shrink-0 text-[9px] text-zinc-600">
                          {folder.completed}/{folder.lessons} lessons
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick actions */}
        <section className="space-y-3">
          <div className="rounded-2xl border border-white/[0.06] bg-gradient-to-br from-indigo-500/[0.1] to-transparent p-5">
            <h2 className="text-sm font-bold text-white">Quick actions</h2>
            <p className="mt-0.5 text-[11px] text-zinc-500">Keep the journey moving forward.</p>
            <div className="mt-4 space-y-2">
              <Link
                to="/folders?new=folder"
                className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.08]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-300">
                  <FolderIcon size={13} />
                </span>
                Create a new folder
                <ArrowRight size={13} className="ml-auto text-zinc-500" />
              </Link>
              <Link
                to="/folders?new=lesson"
                className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.08]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/15 text-sky-300">
                  <ListVideo size={13} />
                </span>
                Add a YouTube lesson
                <ArrowRight size={13} className="ml-auto text-zinc-500" />
              </Link>
              <Link
                to="/students"
                className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.08]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
                  <Users size={13} />
                </span>
                Review student progress
                <ArrowRight size={13} className="ml-auto text-zinc-500" />
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-zinc-300">
              <Clock size={13} className="text-zinc-500" /> Total watch time
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-white">
              {formatWatchTime(totals.watchedSeconds)}
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-zinc-600">
              Calculated from real playback heartbeats, not just page visits.
            </p>
          </div>
        </section>
      </div>

      {/* Recent students */}
      <section className="overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.025]">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <div>
            <h2 className="text-sm font-bold text-white">Recent students</h2>
            <p className="mt-0.5 text-[11px] text-zinc-500">Latest learners and their progress</p>
          </div>
          <Link
            to="/students"
            className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-400 hover:text-indigo-300"
          >
            View all <ArrowRight size={12} />
          </Link>
        </div>

        {data.recentStudents.length === 0 ? (
          <p className="px-5 py-10 text-center text-xs text-zinc-500">
            No students have registered yet.
          </p>
        ) : (
          <div className="divide-y divide-white/[0.04]">
            {data.recentStudents.map((student) => (
              <Link
                key={student._id}
                to={`/students?student=${student._id}`}
                className="flex items-center gap-3 px-5 py-3 transition hover:bg-white/[0.025]"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-[11px] font-bold text-white">
                  {initials(student.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-zinc-200">{student.name}</p>
                  <p className="truncate text-[10px] text-zinc-500">{student.email}</p>
                </div>
                <div className="hidden w-40 shrink-0 sm:block">
                  <div className="flex items-center justify-between text-[9px] text-zinc-500">
                    <span>Progress</span>
                    <span className="font-semibold text-zinc-400">{student.percent}%</span>
                  </div>
                  <ProgressBar percent={student.percent} barClassName="bg-indigo-400" className="mt-1" />
                </div>
                <div className="hidden w-24 shrink-0 text-right md:block">
                  <p className="text-[10px] font-medium text-zinc-400">
                    {formatWatchTime(student.watchedSeconds)}
                  </p>
                  <p className="text-[9px] text-zinc-600">{timeAgo(student.lastWatchedAt)}</p>
                </div>
                <ArrowRight size={14} className="shrink-0 text-zinc-600" />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
