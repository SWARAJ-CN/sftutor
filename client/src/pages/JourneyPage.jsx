import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useJourney } from '../context/JourneyContext';
import { api } from '../lib/api';
import { formatDate, formatWatchTime, initials } from '../lib/format';
import { themeFor } from '../lib/themes';
import ProgressRing from '../components/ProgressRing';
import ProgressBar from '../components/ProgressBar';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle,
  Clock,
  Lock,
  Pencil,
  Play,
  Sparkles,
  Trophy,
  X,
} from '../components/Icons';

export default function JourneyPage() {
  const { user, token, updateUser } = useAuth();
  const { summary, folders, loading } = useJourney();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: user?.name || '',
    journeyTitle: user?.journeyTitle || '',
  });

  if (loading || !summary) {
    return (
      <div className="animate-pulse space-y-5">
        <div className="h-44 rounded-3xl bg-white/[0.04]" />
        <div className="h-28 rounded-2xl bg-white/[0.04]" />
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-36 rounded-2xl bg-white/[0.04]" />
        ))}
      </div>
    );
  }

  const avatar = themeFor(user?.avatarColor);

  const startEditing = () => {
    setForm({ name: user?.name || '', journeyTitle: user?.journeyTitle || '' });
    setError('');
    setEditing(true);
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const data = await api('/auth/me', {
        method: 'PUT',
        token,
        body: { name: form.name, journeyTitle: form.journeyTitle },
      });
      updateUser(data.user);
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-400/80">
          My Journey
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-[1.7rem]">
          {user?.journeyTitle || 'My Development Journey'}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Every completed lesson, every unlocked part — all in one place.
        </p>
      </div>

      {/* Overview */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.07] bg-gradient-to-br from-indigo-500/[0.1] via-violet-500/[0.05] to-[#0b0b14] p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-10 -top-20 h-52 w-52 rounded-full bg-indigo-500/15 blur-3xl" />
        <div className="relative flex flex-col items-center gap-7 sm:flex-row sm:items-center">
          <ProgressRing percent={summary.percent} size={128} sublabel="Complete" />
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-xl font-bold tracking-tight text-white">
              {summary.percent === 100
                ? 'Every part is complete. Incredible work!'
                : summary.percent === 0
                  ? 'A blank canvas — let’s write your first line.'
                  : `${summary.percent}% through your roadmap.`}
            </h2>
            <p className="mt-1.5 text-sm text-zinc-400">
              {summary.completedLessons} of {summary.totalLessons} lessons completed across{' '}
              {summary.totalFolders} parts.
            </p>

            <div className="mt-4 grid max-w-md grid-cols-3 gap-3">
              {[
                { label: 'Lessons', value: summary.completedLessons, icon: CheckCircle },
                { label: 'Parts', value: summary.completedFolders, icon: Trophy },
                { label: 'Watch time', value: formatWatchTime(summary.watchedSeconds), icon: Clock },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-white/[0.06] bg-black/20 px-2.5 py-2"
                >
                  <stat.icon size={13} className="mb-1 text-zinc-500" />
                  <p className="text-sm font-bold text-white">{stat.value}</p>
                  <p className="text-[9px] uppercase tracking-wide text-zinc-500">{stat.label}</p>
                </div>
              ))}
            </div>

            {summary.continueLesson && (
              <Link
                to={`/lesson/${summary.continueLesson._id}`}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-zinc-900 transition hover:bg-zinc-100"
              >
                <Play size={14} /> Continue: {summary.continueLesson.title}
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Profile / journey settings */}
      <section className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-sm font-bold text-white ${avatar.gradient}`}
            >
              {initials(user?.name)}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{user?.name}</p>
              <p className="text-[11px] text-zinc-500">{user?.email}</p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-zinc-600">
                <Calendar size={10} /> Joined {formatDate(user?.createdAt)}
              </p>
            </div>
          </div>

          {!editing && (
            <button
              type="button"
              onClick={startEditing}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-[11px] font-semibold text-zinc-300 transition hover:bg-white/[0.06]"
            >
              <Pencil size={13} /> Edit journey profile
            </button>
          )}
        </div>

        {editing && (
          <form onSubmit={saveProfile} className="mt-4 space-y-3 border-t border-white/[0.06] pt-4">
            {error && (
              <p className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-300">
                {error}
              </p>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Your name
                </span>
                <input
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.035] px-3 py-2.5 text-sm text-zinc-100 outline-none focus:border-indigo-400/50"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Journey title
                </span>
                <input
                  value={form.journeyTitle}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, journeyTitle: event.target.value }))
                  }
                  placeholder="e.g. Full-Stack Developer Journey"
                  className="w-full rounded-xl border border-white/[0.08] bg-white/[0.035] px-3 py-2.5 text-sm text-zinc-100 outline-none focus:border-indigo-400/50"
                />
              </label>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-white px-4 py-2 text-[11px] font-bold text-zinc-900 transition hover:bg-zinc-100 disabled:opacity-60"
              >
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[11px] font-semibold text-zinc-400 transition hover:bg-white/[0.06]"
              >
                <X size={12} /> Cancel
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Timeline */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white">Roadmap</h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Parts unlock sequentially as you complete the previous one.
            </p>
          </div>
          <span className="text-[10px] font-semibold text-zinc-600">
            {summary.completedFolders}/{summary.totalFolders} parts done
          </span>
        </div>

        {folders.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.02] px-6 py-14 text-center">
            <BookOpen size={24} className="text-zinc-600" />
            <p className="mt-3 text-sm font-semibold text-white">Your roadmap is empty</p>
            <p className="mt-1 text-xs text-zinc-500">
              Your mentor will publish the first part soon.
            </p>
          </div>
        ) : (
          <div className="relative space-y-3">
            <div className="absolute bottom-6 left-[27px] top-6 hidden w-px bg-gradient-to-b from-indigo-400/30 via-white/[0.06] to-transparent sm:block" />

            {folders.map((folder, index) => {
              const theme = themeFor(folder.color);
              return (
                <div
                  key={folder._id}
                  className={`relative rounded-2xl border p-4 sm:ml-0 sm:p-5 ${
                    folder.locked
                      ? 'border-white/[0.04] bg-white/[0.015]'
                      : 'border-white/[0.07] bg-white/[0.025]'
                  }`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <div
                      className={`relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-xl shadow-lg ${theme.gradient} ${theme.glow} ${
                        folder.locked ? 'opacity-30 grayscale' : ''
                      }`}
                    >
                      <span>{folder.icon || index + 1}</span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                          Part {index + 1}
                        </span>
                        {folder.completed && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-300">
                            <CheckCircle size={10} /> Done
                          </span>
                        )}
                        {folder.locked && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.04] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-zinc-500">
                            <Lock size={10} /> Locked
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                        <Link
                          to={`/folder/${folder._id}`}
                          className={`text-sm font-semibold transition hover:underline ${
                            folder.locked ? 'text-zinc-500' : 'text-white'
                          }`}
                        >
                          {folder.title}
                        </Link>
                        <span className="text-[10px] text-zinc-500">
                          {folder.completedCount}/{folder.totalLessons} lessons · {folder.percent}%
                        </span>
                      </div>

                      <ProgressBar
                        percent={folder.locked ? 0 : folder.percent}
                        barClassName={theme.bar}
                        className="mt-2.5"
                      />

                      <div className="mt-3 space-y-1">
                        {folder.lessons.map((lesson, lessonIndex) => (
                          <div
                            key={lesson._id}
                            className="flex items-center gap-2.5 rounded-lg px-1.5 py-1.5 hover:bg-white/[0.02]"
                          >
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[9px] font-bold ${
                                lesson.completed
                                  ? 'bg-emerald-500/15 text-emerald-300'
                                  : lesson.locked
                                    ? 'bg-white/[0.03] text-zinc-600'
                                    : 'bg-indigo-500/15 text-indigo-300'
                              }`}
                            >
                              {lesson.completed ? (
                                <CheckCircle size={11} />
                              ) : lesson.locked ? (
                                <Lock size={9} />
                              ) : (
                                lessonIndex + 1
                              )}
                            </span>
                            {lesson.unlocked ? (
                              <Link
                                to={`/lesson/${lesson._id}`}
                                className={`min-w-0 flex-1 truncate text-[11px] transition hover:text-white ${
                                  lesson.completed ? 'text-zinc-500' : 'text-zinc-300'
                                }`}
                              >
                                {lesson.title}
                              </Link>
                            ) : (
                              <span className="min-w-0 flex-1 truncate text-[11px] text-zinc-600">
                                Lesson {lessonIndex + 1}
                              </span>
                            )}
                            <span className="shrink-0 text-[9px] tabular-nums text-zinc-600">
                              {lesson.completed
                                ? formatDate(lesson.progress?.completedAt)
                                : lesson.progress?.percent > 0
                                  ? `${lesson.progress.percent}%`
                                  : ''}
                            </span>
                          </div>
                        ))}
                      </div>

                      {folder.unlocked && !folder.completed && (
                        <Link
                          to={
                            folder.lessons.find((lesson) => lesson.unlocked && !lesson.completed)
                              ? `/lesson/${
                                  folder.lessons.find(
                                    (lesson) => lesson.unlocked && !lesson.completed
                                  )._id
                                }`
                              : `/folder/${folder._id}`
                          }
                          className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300"
                        >
                          Continue this part <ArrowRight size={12} />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-300">
          <Sparkles size={16} />
        </div>
        <p className="text-xs leading-relaxed text-zinc-500">
          <span className="font-semibold text-zinc-300">Keep going.</span> Consistency beats
          intensity. One lesson a day compounds into a career. Your mentor can see your progress
          and will know exactly where to help.
        </p>
      </section>
    </div>
  );
}
