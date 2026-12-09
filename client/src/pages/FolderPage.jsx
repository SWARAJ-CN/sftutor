import { Link, useNavigate, useParams } from 'react-router-dom';
import { useJourney } from '../context/JourneyContext';
import { formatDuration } from '../lib/format';
import { themeFor } from '../lib/themes';
import ProgressBar from '../components/ProgressBar';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Clock,
  Lock,
  Play,
  BookOpen,
} from '../components/Icons';

function FolderSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-8 w-32 rounded-lg bg-white/[0.04]" />
      <div className="h-44 rounded-3xl bg-white/[0.04]" />
      <div className="space-y-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-24 rounded-2xl bg-white/[0.04]" />
        ))}
      </div>
    </div>
  );
}

export default function FolderPage() {
  const { folderId } = useParams();
  const navigate = useNavigate();
  const { findFolder, folders, loading } = useJourney();

  if (loading) return <FolderSkeleton />;

  const folder = findFolder(folderId);

  if (!folder) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center py-24 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] text-zinc-500">
          <BookOpen size={24} />
        </div>
        <h1 className="mt-4 text-lg font-bold text-white">Folder not found</h1>
        <p className="mt-1 text-sm text-zinc-500">
          This part may have been removed by your mentor.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900"
        >
          <ArrowLeft size={16} /> Back to dashboard
        </Link>
      </div>
    );
  }

  const theme = themeFor(folder.color);
  const folderIndex = folders.findIndex((item) => String(item._id) === String(folder._id));
  const nextLesson = folder.lessons.find((lesson) => lesson.unlocked && !lesson.completed);
  const previousFolder = folderIndex > 0 ? folders[folderIndex - 1] : null;

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition hover:text-zinc-300"
      >
        <ArrowLeft size={14} /> Back to dashboard
      </Link>

      {/* Header */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-7">
        <div className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${theme.gradient}`} />
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-white/[0.03] blur-2xl" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-2xl shadow-lg ${theme.gradient} ${theme.glow} ${
                folder.locked ? 'opacity-40 grayscale' : ''
              }`}
            >
              <span>{folder.icon || folderIndex + 1}</span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${theme.soft}`}>
                  Part {folderIndex + 1}
                </span>
                {folder.completed && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                    <CheckCircle size={10} /> Completed
                  </span>
                )}
                {folder.locked && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-zinc-400">
                    <Lock size={10} /> Locked
                  </span>
                )}
              </div>
              <h1 className="mt-2 text-xl font-bold tracking-tight text-white sm:text-2xl">
                {folder.title}
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-zinc-400">
                {folder.description || 'No description added yet.'}
              </p>
            </div>
          </div>

          <div className="w-full shrink-0 sm:w-52">
            <div className="mb-1.5 flex items-center justify-between text-[10px] font-medium">
              <span className="text-zinc-500">Part progress</span>
              <span className={folder.locked ? 'text-zinc-600' : theme.text}>
                {folder.locked ? 'Locked' : `${folder.percent}%`}
              </span>
            </div>
            <ProgressBar percent={folder.locked ? 0 : folder.percent} barClassName={theme.bar} />
            <p className="mt-1.5 text-[10px] text-zinc-600">
              {folder.completedCount} of {folder.totalLessons} lessons complete
            </p>

            {folder.unlocked && nextLesson && (
              <Link
                to={`/lesson/${nextLesson._id}`}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-zinc-900 transition hover:bg-zinc-100"
              >
                <Play size={14} />
                {nextLesson.progress?.percent > 0 ? 'Resume' : 'Start'} part
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Locked state */}
      {folder.locked && (
        <section className="rounded-2xl border border-amber-400/15 bg-amber-400/[0.05] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300">
              <Lock size={18} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">This part is locked</h2>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-zinc-400">
                Finish{' '}
                <span className="font-semibold text-zinc-200">
                  {previousFolder?.title || 'the previous part'}
                </span>{' '}
                to unlock these lessons. Each part opens only after the one before it is complete.
              </p>
              {previousFolder && (
                <Link
                  to={`/folder/${previousFolder._id}`}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[11px] font-semibold text-zinc-300 transition hover:bg-white/[0.06]"
                >
                  Go to previous part <ArrowRight size={13} />
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Lessons */}
      <section>
        <div className="mb-3 flex items-center justify-between px-1">
          <h2 className="text-sm font-semibold text-white">
            Lessons <span className="ml-1 text-xs font-normal text-zinc-500">({folder.totalLessons})</span>
          </h2>
          <p className="text-[10px] text-zinc-600">Watch 90% to complete a lesson</p>
        </div>

        <div className="space-y-2.5">
          {folder.lessons.map((lesson, index) => {
            const status = lesson.completed
              ? 'completed'
              : lesson.locked
                ? 'locked'
                : lesson.progress?.percent > 0
                  ? 'in-progress'
                  : 'available';

            return (
              <div
                key={lesson._id}
                role={lesson.unlocked ? 'button' : undefined}
                tabIndex={lesson.unlocked ? 0 : -1}
                onClick={() => lesson.unlocked && navigate(`/lesson/${lesson._id}`)}
                onKeyDown={(event) => {
                  if (lesson.unlocked && (event.key === 'Enter' || event.key === ' ')) {
                    navigate(`/lesson/${lesson._id}`);
                  }
                }}
                className={`group flex gap-3 rounded-2xl border p-3 transition sm:gap-4 sm:p-4 ${
                  lesson.unlocked
                    ? 'cursor-pointer border-white/[0.06] bg-white/[0.025] hover:border-white/[0.12] hover:bg-white/[0.04]'
                    : 'cursor-not-allowed border-white/[0.04] bg-white/[0.015]'
                }`}
              >
                {/* Thumbnail */}
                <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-xl bg-zinc-900 sm:w-40">
                  <img
                    src={lesson.thumbnail}
                    alt=""
                    loading="lazy"
                    className={`h-full w-full object-cover transition ${
                      lesson.unlocked ? 'opacity-70 group-hover:opacity-90' : 'opacity-20 grayscale'
                    }`}
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-sm ${
                        lesson.locked
                          ? 'bg-black/50 text-zinc-500'
                          : 'bg-white/90 text-zinc-900'
                      }`}
                    >
                      {lesson.locked ? <Lock size={14} /> : <Play size={13} className="ml-0.5" />}
                    </span>
                  </div>
                  <span className="absolute left-1.5 top-1.5 rounded-md bg-black/70 px-1.5 py-0.5 text-[9px] font-bold text-zinc-300">
                    {index + 1}
                  </span>
                </div>

                {/* Body */}
                <div className="min-w-0 flex-1 py-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {status === 'completed' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-300">
                        <CheckCircle size={10} /> Completed
                      </span>
                    )}
                    {status === 'in-progress' && (
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ${theme.soft}`}>
                        In progress · {lesson.progress.percent}%
                      </span>
                    )}
                    {status === 'available' && (
                      <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-indigo-300">
                        Ready
                      </span>
                    )}
                    {status === 'locked' && (
                      <span className="rounded-full bg-white/[0.04] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-zinc-500">
                        Locked
                      </span>
                    )}
                    {lesson.durationSeconds > 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500">
                        <Clock size={10} /> {formatDuration(lesson.durationSeconds)}
                      </span>
                    )}
                  </div>

                  <h3
                    className={`mt-1.5 truncate text-sm font-semibold ${
                      lesson.locked ? 'text-zinc-500' : 'text-zinc-100'
                    }`}
                  >
                    {lesson.locked ? `Lesson ${index + 1}` : lesson.title}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-zinc-500">
                    {lesson.locked
                      ? 'Complete the previous lesson to unlock this video.'
                      : lesson.description || 'Start watching to track your progress.'}
                  </p>

                  {lesson.progress?.percent > 0 && (
                    <div className="mt-2.5 flex items-center gap-2">
                      <ProgressBar
                        percent={lesson.progress.percent}
                        barClassName={lesson.completed ? 'bg-emerald-400' : theme.bar}
                        className="max-w-[220px]"
                      />
                      <span className="text-[9px] font-semibold tabular-nums text-zinc-500">
                        {lesson.progress.percent}%
                      </span>
                    </div>
                  )}
                </div>

                <div className="hidden items-center self-center sm:flex">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                      lesson.locked
                        ? 'bg-white/[0.02] text-zinc-700'
                        : 'bg-white/[0.04] text-zinc-500 transition group-hover:bg-white/[0.08] group-hover:text-white'
                    }`}
                  >
                    {lesson.locked ? <Lock size={13} /> : <ArrowRight size={15} />}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
