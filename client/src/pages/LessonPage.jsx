import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useJourney } from '../context/JourneyContext';
import { api } from '../lib/api';
import { formatDuration } from '../lib/format';
import { themeFor } from '../lib/themes';
import ProgressBar from '../components/ProgressBar';
import YouTubePlayer from '../components/YouTubePlayer';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Clock,
  ExternalLink,
  Lock,
  Play,
  Sparkles,
  Trophy,
} from '../components/Icons';

function LessonSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="h-6 w-24 rounded bg-white/[0.04]" />
      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div className="aspect-video rounded-2xl bg-white/[0.04]" />
          <div className="h-24 rounded-2xl bg-white/[0.04]" />
        </div>
        <div className="h-80 rounded-2xl bg-white/[0.04]" />
      </div>
    </div>
  );
}

export default function LessonPage() {
  const { lessonId } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const { findLesson, findFolder, folders, loading, refresh } = useJourney();

  const lesson = findLesson(lessonId);
  const folder = lesson ? findFolder(lesson.folder) : null;

  const playerRef = useRef(null);
  const playingRef = useRef(false);
  const lastPositionRef = useRef(0);
  const completedAnnouncedRef = useRef(false);

  const [progress, setProgress] = useState(null);
  const [justCompleted, setJustCompleted] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [lessonId]);

  useEffect(() => {
    setProgress(lesson?.progress || null);
    setJustCompleted(false);
    setSaveError('');
    completedAnnouncedRef.current = Boolean(lesson?.progress?.completed);
    lastPositionRef.current = lesson?.progress?.lastPosition || 0;
    // Only reset when the lesson changes. Completion is handled locally so the
    // "lesson completed" banner is not wiped out by the journey refresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId]);

  const sendHeartbeat = useCallback(
    async (allowDelta = true) => {
      const player = playerRef.current;
      if (!player?.getCurrentTime || !lesson?._id || !folder?.unlocked) return;

      const position = Number(player.getCurrentTime()) || 0;
      const duration = Number(player.getDuration()) || 0;
      const previous = lastPositionRef.current;
      let delta = 0;

      if (allowDelta && playingRef.current && position >= previous) {
        delta = Math.min(position - previous, 10);
      }
      lastPositionRef.current = position;

      try {
        const response = await api(`/progress/${lesson._id}`, {
          method: 'POST',
          token,
          body: {
            position,
            duration,
            delta,
            playing: playingRef.current,
          },
        });

        setProgress(response.progress);
        setSaveError('');

        if (response.newlyCompleted && !completedAnnouncedRef.current) {
          completedAnnouncedRef.current = true;
          setJustCompleted(true);
          refresh({ quiet: true }).catch(() => {});
        }
      } catch (error) {
        if (error.status === 403) {
          setSaveError('This lesson is locked. Complete the previous part first.');
          refresh({ quiet: true }).catch(() => {});
        } else if (error.status !== 401) {
          setSaveError('Progress could not be saved right now.');
        }
      }
    },
    [lesson?._id, folder?.unlocked, token, refresh]
  );

  // Periodic heartbeat while the video plays.
  useEffect(() => {
    if (!lesson?.unlocked) return undefined;

    const interval = setInterval(() => {
      if (playingRef.current) sendHeartbeat(true);
    }, 5000);

    const handleVisibility = () => {
      if (document.hidden) sendHeartbeat(true);
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      sendHeartbeat(true);
    };
  }, [lesson?._id, lesson?.unlocked, sendHeartbeat]);

  const handleReady = useCallback(
    (player) => {
      playerRef.current = player;
      const resumeAt = Number(lesson?.progress?.lastPosition) || 0;
      const duration = Number(player.getDuration()) || 0;
      lastPositionRef.current = resumeAt;

      if (
        !lesson?.completed &&
        resumeAt > 3 &&
        (!duration || resumeAt < duration - 5)
      ) {
        player.seekTo(resumeAt, true);
      }
    },
    [lesson?.completed, lesson?.progress?.lastPosition]
  );

  const handleStateChange = useCallback(
    (state) => {
      const isPlaying = state === 1;
      const wasPlaying = playingRef.current;
      playingRef.current = isPlaying;
      if (wasPlaying && !isPlaying) sendHeartbeat(true);
    },
    [sendHeartbeat]
  );

  const flatLessons = useMemo(
    () => folders.flatMap((item) => item.lessons),
    [folders]
  );

  if (loading) return <LessonSkeleton />;

  if (!lesson) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center py-24 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] text-zinc-500">
          <Play size={24} />
        </div>
        <h1 className="mt-4 text-lg font-bold text-white">Lesson not found</h1>
        <p className="mt-1 text-sm text-zinc-500">
          This video may have been removed by your mentor.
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

  if (!lesson.unlocked) {
    return (
      <div className="mx-auto max-w-2xl">
        <Link
          to={`/folder/${lesson.folder}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-300"
        >
          <ArrowLeft size={14} /> Back to {folder?.title || 'folder'}
        </Link>
        <div className="mt-6 rounded-3xl border border-amber-400/15 bg-amber-400/[0.05] p-8 text-center sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-400/10 text-amber-300">
            <Lock size={28} />
          </div>
          <h1 className="mt-5 text-xl font-bold text-white">This lesson is locked</h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
            Complete the previous lesson first. Parts unlock in order so your foundation stays
            strong.
          </p>
          <Link
            to={`/folder/${lesson.folder}`}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100"
          >
            View the part <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  const theme = themeFor(folder?.color);
  const lessonIndex = folder?.lessons.findIndex(
    (item) => String(item._id) === String(lesson._id)
  );
  const nextLesson = flatLessons[flatLessons.findIndex((item) => String(item._id) === String(lesson._id)) + 1];
  const previousLesson = flatLessons[flatLessons.findIndex((item) => String(item._id) === String(lesson._id)) - 1];

  const watched = progress?.watchedSeconds || 0;
  const duration = progress?.durationSeconds || lesson.durationSeconds || 0;
  const percent = progress?.percent || 0;
  const isCompleted = Boolean(progress?.completed);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to={`/folder/${lesson.folder}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition hover:text-zinc-300"
        >
          <ArrowLeft size={14} /> {folder?.icon} {folder?.title}
        </Link>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
          Lesson {(lessonIndex ?? 0) + 1} of {folder?.lessons.length || 1}
        </span>
      </div>

      {justCompleted && (
        <div className="flex flex-col gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.08] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
              <Trophy size={16} />
            </div>
            <div>
              <p className="text-xs font-semibold text-emerald-200">Lesson completed!</p>
              <p className="text-[11px] text-emerald-300/70">
                Your progress was saved and the next part is now unlocked.
              </p>
            </div>
          </div>
          {nextLesson && nextLesson.unlocked && (
            <Link
              to={`/lesson/${nextLesson._id}`}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-2 text-[11px] font-bold text-emerald-950 transition hover:bg-emerald-300"
            >
              Next lesson <ArrowRight size={13} />
            </Link>
          )}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* Main */}
        <div className="min-w-0 space-y-5">
          <YouTubePlayer
            videoId={lesson.videoId}
            onReady={handleReady}
            onStateChange={handleStateChange}
          />

          <section className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${theme.soft}`}>
                    {folder?.title}
                  </span>
                  {isCompleted && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                      <CheckCircle size={10} /> Completed
                    </span>
                  )}
                  {duration > 0 && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500">
                      <Clock size={10} /> {formatDuration(duration)}
                    </span>
                  )}
                </div>
                <h1 className="mt-2 text-lg font-bold tracking-tight text-white sm:text-xl">
                  {lesson.title}
                </h1>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-zinc-400">
                  {lesson.description || 'Watch the video to continue your journey.'}
                </p>
              </div>
              <a
                href={lesson.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-[10px] font-semibold text-zinc-400 transition hover:bg-white/[0.06] hover:text-zinc-200"
              >
                YouTube <ExternalLink size={11} />
              </a>
            </div>

            {/* Progress */}
            <div className="mt-5 rounded-xl border border-white/[0.05] bg-black/20 p-4">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-zinc-300">Watch progress</span>
                <span className={`font-bold tabular-nums ${isCompleted ? 'text-emerald-400' : theme.text}`}>
                  {isCompleted ? '100%' : `${percent}%`}
                </span>
              </div>
              <ProgressBar
                percent={isCompleted ? 100 : percent}
                barClassName={isCompleted ? 'bg-emerald-400' : theme.bar}
                className="mt-2 h-2"
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-zinc-500">
                <span>
                  {formatDuration(watched)} watched of {formatDuration(duration)}
                </span>
                <span>
                  {isCompleted
                    ? 'Part complete'
                    : `${Math.max(0, 90 - percent)}% more to complete`}
                </span>
              </div>
              {saveError && <p className="mt-2 text-[10px] text-rose-400">{saveError}</p>}
              {!saveError && (
                <p className="mt-2 flex items-center gap-1 text-[10px] text-zinc-600">
                  <span className="h-1 w-1 rounded-full bg-emerald-400" />
                  Progress saves automatically every few seconds
                </p>
              )}
            </div>
          </section>

          {/* Prev / next */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            {previousLesson ? (
              <Link
                to={`/lesson/${previousLesson._id}`}
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-4 py-2.5 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.05]"
              >
                <ArrowLeft size={14} /> Previous lesson
              </Link>
            ) : (
              <span />
            )}

            {nextLesson ? (
              nextLesson.unlocked ? (
                <Link
                  to={`/lesson/${nextLesson._id}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-zinc-900 transition hover:bg-zinc-100"
                >
                  Next lesson <ArrowRight size={14} />
                </Link>
              ) : (
                <span className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-2.5 text-xs font-medium text-zinc-600">
                  <Lock size={13} /> Complete this lesson to unlock the next
                </span>
              )
            ) : (
              <Link
                to="/journey"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-zinc-900"
              >
                <Sparkles size={14} /> See your journey
              </Link>
            )}
          </div>
        </div>

        {/* Playlist */}
        <aside className="space-y-3">
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-white">In this part</p>
              <span className="text-[10px] text-zinc-500">
                {folder?.completedCount}/{folder?.totalLessons}
              </span>
            </div>
            <ProgressBar
              percent={folder?.percent || 0}
              barClassName={theme.bar}
              className="mt-2.5"
            />

            <div className="mt-3 space-y-1">
              {folder?.lessons.map((item, index) => {
                const active = String(item._id) === String(lesson._id);
                return (
                  <Link
                    key={item._id}
                    to={item.unlocked ? `/lesson/${item._id}` : '#'}
                    onClick={(event) => {
                      if (!item.unlocked) event.preventDefault();
                    }}
                    className={`flex items-start gap-2.5 rounded-xl px-2.5 py-2 transition ${
                      active
                        ? 'bg-white/[0.06]'
                        : item.unlocked
                          ? 'hover:bg-white/[0.04]'
                          : 'cursor-not-allowed opacity-60'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold ${
                        item.completed
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : active
                            ? 'bg-indigo-500/20 text-indigo-300'
                            : 'bg-white/[0.04] text-zinc-500'
                      }`}
                    >
                      {item.completed ? (
                        <CheckCircle size={12} />
                      ) : item.locked ? (
                        <Lock size={11} />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`line-clamp-2 text-[11px] font-medium leading-snug ${
                          item.locked ? 'text-zinc-600' : active ? 'text-white' : 'text-zinc-400'
                        }`}
                      >
                        {item.unlocked ? item.title : `Lesson ${index + 1}`}
                      </p>
                      {item.progress?.percent > 0 && (
                        <div className="mt-1 flex items-center gap-1.5">
                          <div className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                            <div
                              className={`h-full rounded-full ${item.completed ? 'bg-emerald-400' : theme.bar}`}
                              style={{ width: `${item.progress.percent}%` }}
                            />
                          </div>
                          <span className="text-[8px] tabular-nums text-zinc-600">
                            {item.progress.percent}%
                          </span>
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate(`/folder/${lesson.folder}`)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-4 py-2.5 text-[11px] font-semibold text-zinc-300 transition hover:bg-white/[0.05]"
          >
            <ArrowLeft size={13} /> Back to all lessons
          </button>
        </aside>
      </div>
    </div>
  );
}
