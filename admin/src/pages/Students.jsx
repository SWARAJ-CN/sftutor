import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import {
  formatDate,
  formatDuration,
  formatWatchTime,
  initials,
  timeAgo,
} from '../lib/format';
import { themeFor } from '../lib/themes';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import ProgressBar from '../components/ProgressBar';
import {
  ArrowRight,
  CheckCircle,
  Clock,
  Flame,
  Loader2,
  Lock,
  RefreshCw,
  Search,
  TrendingUp,
  Trash2,
  Users,
} from '../components/Icons';

function StudentDetail({ studentId, token, onClose, onChanged }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [resetting, setResetting] = useState(false);
  const [toast, setToast] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api(`/admin/students/${studentId}`, { token });
      setData(response);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [studentId, token]);

  useEffect(() => {
    load();
  }, [load]);

  const resetProgress = async () => {
    const confirmed = window.confirm(
      `Reset all progress for ${data?.student?.name || 'this student'}?\n\nThey will start from the first lesson again. This cannot be undone.`
    );
    if (!confirmed) return;

    setResetting(true);
    try {
      await api(`/admin/students/${studentId}/progress`, { method: 'DELETE', token });
      setToast({ message: 'Student progress has been reset.', type: 'success' });
      await load();
      onChanged?.();
    } catch (err) {
      setToast({ message: err.message, type: 'error' });
    } finally {
      setResetting(false);
    }
  };

  const summary = data?.journey?.summary;

  return (
    <Modal
      open
      onClose={onClose}
      title={data?.student?.name || 'Student progress'}
      subtitle={data?.student?.email || 'Loading student…'}
      maxWidth="max-w-3xl"
    >
      {loading && !data ? (
        <div className="flex items-center justify-center gap-2 py-16 text-xs text-zinc-500">
          <Loader2 size={18} className="text-indigo-400" /> Loading progress…
        </div>
      ) : error && !data ? (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.06] px-4 py-3 text-xs text-rose-300">
          {error}
        </div>
      ) : (
        data && (
          <div className="space-y-5">
            {/* Student summary */}
            <div className="rounded-2xl border border-white/[0.06] bg-gradient-to-br from-indigo-500/[0.1] to-transparent p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white">
                    {initials(data.student.name)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{data.student.name}</p>
                    <p className="text-[11px] text-zinc-500">
                      {data.student.journeyTitle || 'Development journey'}
                    </p>
                    <p className="mt-0.5 text-[10px] text-zinc-600">
                      Joined {formatDate(data.student.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="grid flex-1 grid-cols-3 gap-2 sm:ml-4">
                  {[
                    { label: 'Complete', value: `${summary?.percent || 0}%` },
                    {
                      label: 'Lessons',
                      value: `${summary?.completedLessons || 0}/${summary?.totalLessons || 0}`,
                    },
                    {
                      label: 'Watch time',
                      value: formatWatchTime(summary?.watchedSeconds || 0),
                    },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-white/[0.06] bg-black/20 px-2.5 py-2 text-center"
                    >
                      <p className="text-sm font-bold text-white">{stat.value}</p>
                      <p className="text-[9px] uppercase tracking-wide text-zinc-500">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <ProgressBar
                percent={summary?.percent || 0}
                barClassName="bg-indigo-400"
                className="mt-4 h-2"
              />
            </div>

            {/* Folders */}
            <div className="space-y-3">
              {data.journey.folders.length === 0 && (
                <p className="py-8 text-center text-xs text-zinc-500">
                  No folders have been published yet.
                </p>
              )}

              {data.journey.folders.map((folder, folderIndex) => {
                const theme = themeFor(folder.color);
                return (
                  <div
                    key={folder._id}
                    className="overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.02]"
                  >
                    <div className="flex items-center gap-3 border-b border-white/[0.04] px-3 py-2.5">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-sm ${theme.gradient} ${
                          folder.locked ? 'opacity-40 grayscale' : ''
                        }`}
                      >
                        {folder.icon || folderIndex + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-zinc-200">
                          {folder.title}
                        </p>
                        <p className="text-[9px] text-zinc-500">
                          {folder.completedCount}/{folder.totalLessons} lessons · {folder.percent}%
                        </p>
                      </div>
                      {folder.locked ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.04] px-2 py-0.5 text-[8px] font-bold uppercase tracking-wide text-zinc-500">
                          <Lock size={9} /> Locked
                        </span>
                      ) : folder.completed ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wide text-emerald-300">
                          <CheckCircle size={9} /> Completed
                        </span>
                      ) : (
                        <span className={`rounded-full px-2 py-0.5 text-[8px] font-bold uppercase tracking-wide ${theme.soft}`}>
                          {folder.percent}%
                        </span>
                      )}
                    </div>

                    <div className="divide-y divide-white/[0.03]">
                      {folder.lessons.map((lesson, lessonIndex) => {
                        const progress = lesson.progress || {};
                        const status = lesson.completed
                          ? 'completed'
                          : progress.percent > 0
                            ? 'in-progress'
                            : lesson.locked
                              ? 'locked'
                              : 'not-started';
                        return (
                          <div key={lesson._id} className="px-3 py-2.5">
                            <div className="flex items-start gap-2.5">
                              <span
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[9px] font-bold ${
                                  status === 'completed'
                                    ? 'bg-emerald-500/15 text-emerald-300'
                                    : status === 'locked'
                                      ? 'bg-white/[0.03] text-zinc-600'
                                      : status === 'in-progress'
                                        ? 'bg-indigo-500/15 text-indigo-300'
                                        : 'bg-white/[0.04] text-zinc-500'
                                }`}
                              >
                                {status === 'completed' ? (
                                  <CheckCircle size={11} />
                                ) : status === 'locked' ? (
                                  <Lock size={9} />
                                ) : (
                                  lessonIndex + 1
                                )}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <p
                                    className={`truncate text-[11px] font-medium ${
                                      lesson.locked ? 'text-zinc-500' : 'text-zinc-300'
                                    }`}
                                  >
                                    {lesson.unlocked ? lesson.title : `Lesson ${lessonIndex + 1}`}
                                  </p>
                                  <span className="shrink-0 text-[9px] text-zinc-600">
                                    {status === 'completed'
                                      ? `Completed ${formatDate(progress.completedAt)}`
                                      : progress.percent > 0
                                        ? `${progress.percent}% · ${formatDuration(progress.watchedSeconds)} watched`
                                        : status === 'locked'
                                          ? 'Locked'
                                          : 'Not started'}
                                  </span>
                                </div>
                                {progress.percent > 0 && (
                                  <ProgressBar
                                    percent={lesson.completed ? 100 : progress.percent}
                                    barClassName={lesson.completed ? 'bg-emerald-400' : theme.bar}
                                    className="mt-1.5 max-w-sm"
                                  />
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col items-start justify-between gap-2 border-t border-white/[0.06] pt-4 sm:flex-row sm:items-center">
              <p className="text-[10px] leading-relaxed text-zinc-600">
                Resetting removes all saved watch progress and restarts the journey from part one.
              </p>
              <button
                type="button"
                onClick={resetProgress}
                disabled={resetting}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-500/20 bg-rose-500/[0.06] px-3 py-1.5 text-[10px] font-semibold text-rose-300 transition hover:bg-rose-500/10 disabled:opacity-60"
              >
                {resetting ? <Loader2 size={12} /> : <Trash2 size={12} />} Reset progress
              </button>
            </div>

            <Toast
              message={toast?.message}
              type={toast?.type}
              onClose={() => setToast(null)}
            />
          </div>
        )
      )}
    </Modal>
  );
}

export default function Students() {
  const { token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [students, setStudents] = useState([]);
  const [totalLessons, setTotalLessons] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(searchParams.get('student') || null);
  const [toast, setToast] = useState(null);

  const load = useCallback(
    async ({ quiet = false } = {}) => {
      if (!quiet) setLoading(true);
      try {
        const data = await api('/admin/students', { token });
        setStudents(data.students);
        setTotalLessons(data.totalLessons);
        setError('');
      } catch (err) {
        setError(err.message);
      } finally {
        if (!quiet) setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    load();
  }, [load]);

  const studentParam = searchParams.get('student');
  useEffect(() => {
    if (studentParam) setSelectedId(studentParam);
  }, [studentParam]);

  const openStudent = (studentId) => {
    setSelectedId(studentId);
    setSearchParams({ student: studentId }, { replace: true });
  };

  const closeStudent = () => {
    setSelectedId(null);
    if (studentParam) setSearchParams({}, { replace: true });
  };

  const changed = () => {
    load({ quiet: true });
    setToast({ message: 'Progress refreshed.', type: 'success' });
  };

  const filtered = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return students;
    return students.filter(
      (student) =>
        student.name.toLowerCase().includes(value) ||
        student.email.toLowerCase().includes(value) ||
        (student.journeyTitle || '').toLowerCase().includes(value)
    );
  }, [students, query]);

  const stats = useMemo(() => {
    if (students.length === 0) {
      return { average: 0, completed: 0, activeToday: 0 };
    }
    const average = Math.round(
      students.reduce((sum, student) => sum + student.percent, 0) / students.length
    );
    const completed = students.reduce((sum, student) => sum + student.completedLessons, 0);
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const activeToday = students.filter(
      (student) => student.lastWatchedAt && new Date(student.lastWatchedAt) >= startOfToday
    ).length;
    return { average, completed, activeToday };
  }, [students]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-400/80">
            People & progress
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-[1.7rem]">
            Students & Progress
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            See exactly how much each student has watched and completed.
          </p>
        </div>
        <button
          type="button"
          onClick={() => load()}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-[11px] font-semibold text-zinc-300 transition hover:bg-white/[0.06] sm:self-auto"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {[
          { icon: Users, label: 'Students', value: students.length, accent: 'bg-indigo-500/10 text-indigo-400' },
          { icon: TrendingUp, label: 'Avg completion', value: `${stats.average}%`, accent: 'bg-emerald-500/10 text-emerald-400' },
          { icon: CheckCircle, label: 'Lessons completed', value: stats.completed, accent: 'bg-sky-500/10 text-sky-400' },
          { icon: Flame, label: 'Active today', value: stats.activeToday, accent: 'bg-amber-500/10 text-amber-400' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
            <div className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ${stat.accent}`}>
              <stat.icon size={15} />
            </div>
            <p className="text-xl font-bold text-white">{stat.value}</p>
            <p className="text-[10px] font-medium text-zinc-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.06] px-4 py-3 text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Search */}
      <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-2.5">
        <Search size={15} className="text-zinc-500" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name, email or journey title…"
          className="w-full bg-transparent text-xs text-zinc-200 placeholder:text-zinc-600 outline-none"
        />
        <span className="shrink-0 text-[10px] text-zinc-600">{filtered.length} shown</span>
      </div>

      {/* List */}
      {loading && students.length === 0 ? (
        <div className="animate-pulse space-y-2">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-20 rounded-2xl bg-white/[0.04]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.02] px-6 py-14 text-center">
          <Users size={22} className="mx-auto text-zinc-600" />
          <p className="mt-3 text-sm font-semibold text-white">
            {students.length === 0 ? 'No students yet' : 'No matching students'}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {students.length === 0
              ? 'Students will appear here after they register on the student site.'
              : 'Try a different search term.'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.025]">
          <div className="hidden border-b border-white/[0.05] px-4 py-2.5 text-[9px] font-bold uppercase tracking-wider text-zinc-600 md:grid md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_100px_110px_40px] md:items-center md:gap-3">
            <span>Student</span>
            <span>Overall progress</span>
            <span>Lessons</span>
            <span>Last active</span>
            <span />
          </div>

          <div className="divide-y divide-white/[0.04]">
            {filtered.map((student) => (
              <button
                key={student._id}
                type="button"
                onClick={() => openStudent(student._id)}
                className="flex w-full flex-col gap-3 px-4 py-3 text-left transition hover:bg-white/[0.025] md:grid md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_100px_110px_40px] md:items-center md:gap-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-[10px] font-bold text-white">
                    {initials(student.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-zinc-200">{student.name}</p>
                    <p className="truncate text-[10px] text-zinc-500">{student.email}</p>
                    <p className="truncate text-[9px] text-zinc-600">
                      {student.journeyTitle || 'Development journey'} · joined{' '}
                      {formatDate(student.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex w-full items-center gap-2">
                  <ProgressBar percent={student.percent} barClassName="bg-indigo-400" />
                  <span className="w-8 shrink-0 text-right text-[10px] font-bold text-zinc-400">
                    {student.percent}%
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-[10px] text-zinc-500 md:block">
                  <span className="md:hidden">Lessons</span>
                  <span className="font-semibold text-zinc-300">
                    {student.completedLessons}/{totalLessons}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-[10px] text-zinc-500 md:block">
                  <span className="inline-flex items-center gap-1 md:hidden">
                    <Clock size={10} /> Last active
                  </span>
                  <span>
                    {timeAgo(student.lastWatchedAt)}
                    <span className="hidden text-zinc-600 lg:block">
                      {formatWatchTime(student.watchedSeconds)} watched
                    </span>
                  </span>
                </div>

                <div className="hidden justify-end md:flex">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.04] text-zinc-500">
                    <ArrowRight size={13} />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedId && (
        <StudentDetail
          studentId={selectedId}
          token={token}
          onClose={closeStudent}
          onChanged={changed}
        />
      )}

      <Toast
        message={toast?.message}
        type={toast?.type}
        onClose={() => setToast(null)}
      />
    </div>
  );
}
