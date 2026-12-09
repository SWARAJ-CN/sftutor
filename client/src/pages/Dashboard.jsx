import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useJourney } from '../context/JourneyContext';
import { firstName, formatWatchTime } from '../lib/format';
import { themeFor } from '../lib/themes';
import ProgressRing from '../components/ProgressRing';
import ProgressBar from '../components/ProgressBar';
import {
  ArrowRight,
  BookOpen,
  CheckCircle,
  Clock,
  Flame,
  Lock,
  Play,
  Sparkles,
  Trophy,
} from '../components/Icons';

function StatCard({ icon: Icon, label, value, hint, accent }) {
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4 sm:p-5">
      <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl ${accent}`}>
        <Icon size={17} />
      </div>
      <p className="text-xl font-bold tracking-tight text-white">{value}</p>
      <p className="mt-0.5 text-[11px] font-medium text-zinc-500">{label}</p>
      {hint && <p className="mt-2 text-[10px] text-zinc-600">{hint}</p>}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-52 rounded-3xl bg-white/[0.04]" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-32 rounded-2xl bg-white/[0.04]" />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="h-48 rounded-2xl bg-white/[0.04]" />
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { folders, summary, loading } = useJourney();

  if (loading || !summary) return <DashboardSkeleton />;

  const continueLesson = summary.continueLesson;
  const continueFolder = continueLesson
    ? folders.find((folder) => String(folder._id) === String(continueLesson.folderId))
    : null;

  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-400/80">
            {today}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-[1.7rem]">
            Welcome back, {firstName(user?.name)} 👋
          </h1>
        </div>
        <p className="text-xs text-zinc-500">
          {summary.completedLessons} of {summary.totalLessons} lessons complete
        </p>
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-indigo-400/15 bg-gradient-to-br from-indigo-500/[0.14] via-violet-500/[0.08] to-[#0b0b14] p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-indigo-500/15 blur-3xl" />

        <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-400/20 bg-amber-400/10 px-2.5 py-1 text-[10px] font-semibold text-amber-300">
              <Flame size={12} /> Keep the streak alive
            </div>
            <h2 className="text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
              {summary.percent === 0
                ? 'Your developer journey starts here.'
                : summary.percent === 100
                  ? 'You completed the full journey! 🎉'
                  : 'You are building something real.'}
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
              {summary.percent === 100
                ? 'Every part is complete. Revisit any lesson, or ask your mentor for the next challenge.'
                : 'Each part unlocks the next. Watch at least 90% of a video to complete it and move forward.'}
            </p>

            {continueLesson && continueFolder ? (
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  to={`/lesson/${continueLesson._id}`}
                  className="group inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-zinc-900 shadow-lg shadow-black/20 transition hover:bg-zinc-100"
                >
                  <Play size={16} />
                  {continueLesson.progress?.percent > 0 ? 'Resume lesson' : 'Start learning'}
                  <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
                </Link>
                <div className="min-w-0 text-xs text-zinc-400">
                  <p className="truncate font-medium text-zinc-300">{continueLesson.title}</p>
                  <p className="truncate text-[11px] text-zinc-500">
                    {continueFolder.icon} {continueFolder.title}
                    {continueLesson.progress?.percent > 0
                      ? ` · ${continueLesson.progress.percent}% watched`
                      : ''}
                  </p>
                </div>
              </div>
            ) : (
              <Link
                to="/journey"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100"
              >
                <Trophy size={16} /> View your journey
              </Link>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-5 self-stretch rounded-2xl border border-white/[0.07] bg-black/20 px-5 py-4 backdrop-blur-sm lg:self-auto">
            <ProgressRing percent={summary.percent} size={112} sublabel="Overall" />
            <div className="space-y-3 text-xs">
              <div>
                <p className="text-lg font-bold text-white">
                  {summary.completedLessons}
                  <span className="text-sm font-medium text-zinc-500">
                    /{summary.totalLessons}
                  </span>
                </p>
                <p className="text-[10px] text-zinc-500">Lessons done</p>
              </div>
              <div>
                <p className="text-lg font-bold text-white">
                  {summary.completedFolders}
                  <span className="text-sm font-medium text-zinc-500">
                    /{summary.totalFolders}
                  </span>
                </p>
                <p className="text-[10px] text-zinc-500">Parts finished</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <StatCard
          icon={CheckCircle}
          label="Lessons completed"
          value={summary.completedLessons}
          hint={`${summary.totalLessons - summary.completedLessons} lessons left to complete`}
          accent="bg-emerald-500/10 text-emerald-400"
        />
        <StatCard
          icon={Clock}
          label="Watch time"
          value={formatWatchTime(summary.watchedSeconds)}
          hint="Tracked automatically"
          accent="bg-sky-500/10 text-sky-400"
        />
        <StatCard
          icon={Trophy}
          label="Parts finished"
          value={`${summary.completedFolders}/${summary.totalFolders}`}
          hint="Sequential completion"
          accent="bg-amber-500/10 text-amber-400"
        />
      </section>

      {/* Folders */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white">Your learning path</h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Follow the folders in order — each one unlocks the next.
            </p>
          </div>
          <Link
            to="/journey"
            className="hidden items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 sm:inline-flex"
          >
            Full journey <ArrowRight size={14} />
          </Link>
        </div>

        {folders.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.02] px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-300">
              <BookOpen size={22} />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-white">No folders yet</h3>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-zinc-500">
              Your mentor has not published the first part yet. Check back soon.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {folders.map((folder, index) => {
              const theme = themeFor(folder.color);
              const nextLesson = folder.lessons.find(
                (lesson) => lesson.unlocked && !lesson.completed
              );
              return (
                <Link
                  key={folder._id}
                  to={`/folder/${folder._id}`}
                  className={`group relative overflow-hidden rounded-2xl border bg-white/[0.025] p-5 transition hover:-translate-y-0.5 hover:bg-white/[0.04] ${
                    folder.locked
                      ? 'border-white/[0.05]'
                      : 'border-white/[0.08] hover:border-white/[0.14]'
                  }`}
                >
                  <div className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${theme.gradient} ${folder.locked ? 'opacity-20' : 'opacity-80'}`} />

                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-lg shadow-lg ${theme.gradient} ${theme.glow} ${
                        folder.locked ? 'opacity-40 grayscale' : ''
                      }`}
                    >
                      <span>{folder.icon || index + 1}</span>
                    </div>
                    {folder.locked ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.03] px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                        <Lock size={10} /> Locked
                      </span>
                    ) : folder.completed ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                        <CheckCircle size={10} /> Completed
                      </span>
                    ) : (
                      <span className={`rounded-full border px-2 py-1 text-[9px] font-bold uppercase tracking-wider ${theme.soft}`}>
                        Part {index + 1}
                      </span>
                    )}
                  </div>

                  <h3
                    className={`mt-4 text-[15px] font-semibold tracking-tight ${
                      folder.locked ? 'text-zinc-500' : 'text-white'
                    }`}
                  >
                    {folder.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 min-h-[32px] text-xs leading-relaxed text-zinc-500">
                    {folder.description || 'No description added yet.'}
                  </p>

                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-[10px] font-medium">
                      <span className="text-zinc-500">
                        {folder.completedCount}/{folder.totalLessons} lessons
                      </span>
                      <span className={folder.locked ? 'text-zinc-600' : theme.text}>
                        {folder.locked ? 'Locked' : `${folder.percent}%`}
                      </span>
                    </div>
                    <ProgressBar
                      percent={folder.locked ? 0 : folder.percent}
                      barClassName={theme.bar}
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/[0.05] pt-3">
                    <p className="min-w-0 truncate text-[10px] text-zinc-500">
                      {folder.locked ? (
                        'Complete the previous part to unlock'
                      ) : nextLesson ? (
                        <>
                          <span className="text-zinc-600">Up next · </span>
                          {nextLesson.title}
                        </>
                      ) : (
                        <span className="text-emerald-400">All lessons completed</span>
                      )}
                    </p>
                    <span className="ml-3 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-zinc-500 transition group-hover:bg-white/[0.08] group-hover:text-white">
                      {folder.locked ? <Lock size={12} /> : <ArrowRight size={14} />}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Tip */}
      <section className="flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-violet-300">
          <Sparkles size={16} />
        </div>
        <p className="text-xs leading-relaxed text-zinc-500">
          <span className="font-semibold text-zinc-300">How progress works:</span> your watch
          time is saved every few seconds. Watch at least <span className="text-zinc-300">90%</span>{' '}
          of a video to complete that part and unlock the next one.
        </p>
      </section>
    </div>
  );
}
