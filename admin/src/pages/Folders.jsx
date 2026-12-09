import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { formatDuration } from '../lib/format';
import { folderColorOptions, themeFor } from '../lib/themes';
import { extractVideoId, youtubeThumbnail } from '../lib/youtube';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import ProgressBar from '../components/ProgressBar';
import {
  AlertCircle,
  ChevronDown,
  Clock,
  ExternalLink,
  FolderIcon,
  ListVideo,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Users,
  Video,
} from '../components/Icons';

const inputClass =
  'w-full rounded-xl border border-white/[0.08] bg-white/[0.035] px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-500/10';
const labelClass = 'mb-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-500';

function FormError({ message }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2 rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-300">
      <AlertCircle size={14} className="mt-0.5 shrink-0" />
      {message}
    </div>
  );
}

function FolderForm({ initial, token, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    icon: initial?.icon || '📘',
    color: initial?.color || 'indigo',
    order: initial?.order ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const update = (field) => (event) =>
    setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const body = {
        title: form.title,
        description: form.description,
        icon: form.icon,
        color: form.color,
      };
      if (form.order !== '') body.order = Number(form.order);

      if (initial) {
        await api(`/admin/folders/${initial._id}`, { method: 'PUT', token, body });
      } else {
        await api('/admin/folders', { method: 'POST', token, body });
      }

      onSaved(initial ? 'Folder updated.' : 'Folder created.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={initial ? 'Edit folder' : 'Create folder'}
      subtitle="Folders are the parts of the journey. They unlock in order."
      maxWidth="max-w-xl"
    >
      <form onSubmit={submit} className="space-y-4">
        <FormError message={error} />

        <div className="flex items-end gap-3">
          <div>
            <span className={labelClass}>Icon</span>
            <input
              value={form.icon}
              onChange={update('icon')}
              maxLength={4}
              className="w-16 rounded-xl border border-white/[0.08] bg-white/[0.035] px-3 py-2.5 text-center text-xl outline-none focus:border-indigo-400/50"
            />
          </div>
          <div className="flex-1">
            <span className={labelClass}>Folder title</span>
            <input
              value={form.title}
              onChange={update('title')}
              placeholder="e.g. React Essentials"
              required
              className={inputClass}
            />
          </div>
        </div>

        <label className="block">
          <span className={labelClass}>Description</span>
          <textarea
            value={form.description}
            onChange={update('description')}
            rows={3}
            placeholder="What will students learn in this part?"
            className={`${inputClass} resize-none`}
          />
        </label>

        <div>
          <span className={labelClass}>Color theme</span>
          <div className="flex flex-wrap gap-2">
            {folderColorOptions.map((color) => {
              const theme = themeFor(color);
              const selected = form.color === color;
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, color }))}
                  title={color}
                  className={`h-8 w-8 rounded-lg bg-gradient-to-br transition ${theme.gradient} ${
                    selected
                      ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0c0c16]'
                      : 'opacity-60 hover:opacity-100'
                  }`}
                />
              );
            })}
          </div>
        </div>

        <label className="block max-w-[180px]">
          <span className={labelClass}>Order (optional)</span>
          <input
            type="number"
            value={form.order}
            onChange={update('order')}
            placeholder="Auto"
            className={inputClass}
          />
          <span className="mt-1 block text-[9px] text-zinc-600">Lower numbers appear first.</span>
        </label>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-zinc-300 transition hover:bg-white/[0.06]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-zinc-900 transition hover:bg-zinc-100 disabled:opacity-60"
          >
            {saving && <Loader2 size={14} />}
            {initial ? 'Save changes' : 'Create folder'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function LessonForm({ initial, presetFolderId, folders, token, onClose, onSaved }) {
  const [form, setForm] = useState({
    folder: initial?.folder || presetFolderId || folders[0]?._id || '',
    title: initial?.title || '',
    youtubeUrl: initial?.youtubeUrl || '',
    description: initial?.description || '',
    order: initial?.order ?? '',
    durationSeconds: initial?.durationSeconds ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const update = (field) => (event) =>
    setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const previewId = useMemo(() => extractVideoId(form.youtubeUrl), [form.youtubeUrl]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const body = {
        folder: form.folder,
        title: form.title,
        youtubeUrl: form.youtubeUrl,
        description: form.description,
      };
      if (form.order !== '') body.order = Number(form.order);
      if (form.durationSeconds !== '') body.durationSeconds = Number(form.durationSeconds);

      if (initial) {
        await api(`/admin/lessons/${initial._id}`, { method: 'PUT', token, body });
      } else {
        await api('/admin/lessons', { method: 'POST', token, body });
      }

      onSaved(initial ? 'Lesson updated.' : 'Lesson added to the folder.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={initial ? 'Edit lesson' : 'Add YouTube lesson'}
      subtitle="Give the video a custom name. Students see the title, not the raw URL."
      maxWidth="max-w-2xl"
    >
      <form onSubmit={submit} className="space-y-4">
        <FormError message={error} />

        <label className="block">
          <span className={labelClass}>Folder / part</span>
          <select value={form.folder} onChange={update('folder')} required className={inputClass}>
            {folders.map((folder) => (
              <option key={folder._id} value={folder._id} className="bg-[#0c0c16]">
                {folder.icon} {folder.title}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className={labelClass}>Custom tutorial name</span>
          <input
            value={form.title}
            onChange={update('title')}
            placeholder="e.g. React Hooks in 20 Minutes"
            required
            className={inputClass}
          />
          <span className="mt-1 block text-[9px] text-zinc-600">
            This is the name students will see on their dashboard.
          </span>
        </label>

        <label className="block">
          <span className={labelClass}>YouTube URL</span>
          <input
            value={form.youtubeUrl}
            onChange={update('youtubeUrl')}
            placeholder="https://www.youtube.com/watch?v=..."
            required
            className={inputClass}
          />
          <span className="mt-1 block text-[9px] text-zinc-600">
            Supports youtube.com/watch, youtu.be, shorts, embed and live links.
          </span>
        </label>

        {form.youtubeUrl && (
          <div className="overflow-hidden rounded-xl border border-white/[0.06] bg-black/20">
            {previewId ? (
              <div className="flex items-center gap-3 p-2.5">
                <img
                  src={youtubeThumbnail(previewId)}
                  alt="Video preview"
                  className="h-14 w-24 rounded-lg object-cover"
                />
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                    <Video size={12} /> Valid YouTube video
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-zinc-500">ID: {previewId}</p>
                  <a
                    href={`https://www.youtube.com/watch?v=${previewId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-0.5 inline-flex items-center gap-1 text-[9px] text-indigo-400 hover:text-indigo-300"
                  >
                    Preview on YouTube <ExternalLink size={9} />
                  </a>
                </div>
              </div>
            ) : (
              <p className="flex items-center gap-2 px-3 py-3 text-[11px] text-amber-300">
                <AlertCircle size={14} /> Paste a complete video URL to preview it.
              </p>
            )}
          </div>
        )}

        <label className="block">
          <span className={labelClass}>Description</span>
          <textarea
            value={form.description}
            onChange={update('description')}
            rows={2}
            placeholder="A short note about what this lesson covers."
            className={`${inputClass} resize-none`}
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className={labelClass}>Order in folder</span>
            <input
              type="number"
              value={form.order}
              onChange={update('order')}
              placeholder="Auto"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className={labelClass}>Duration in seconds (optional)</span>
            <input
              type="number"
              min="0"
              value={form.durationSeconds}
              onChange={update('durationSeconds')}
              placeholder="Filled automatically on first watch"
              className={inputClass}
            />
          </label>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-zinc-300 transition hover:bg-white/[0.06]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || !form.folder}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-zinc-900 transition hover:bg-zinc-100 disabled:opacity-60"
          >
            {saving && <Loader2 size={14} />}
            {initial ? 'Save lesson' : 'Add lesson'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function Folders() {
  const { token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [folders, setFolders] = useState([]);
  const [studentCount, setStudentCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState({});
  const [folderModal, setFolderModal] = useState(null);
  const [lessonModal, setLessonModal] = useState(null);
  const [toast, setToast] = useState(null);

  const load = async ({ quiet = false } = {}) => {
    if (!quiet) setLoading(true);
    try {
      const data = await api('/admin/folders', { token });
      setFolders(data.folders);
      setStudentCount(data.studentCount);
      setExpanded((prev) => {
        const next = { ...prev };
        for (const folder of data.folders) {
          if (!(folder._id in next)) next[folder._id] = true;
        }
        return next;
      });
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      if (!quiet) setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const newParam = searchParams.get('new');
  useEffect(() => {
    if (loading || !newParam) return;

    if (newParam === 'folder') {
      setFolderModal({ folder: null });
    } else if (newParam === 'lesson') {
      if (folders.length > 0) {
        setLessonModal({ lesson: null, folderId: folders[0]._id });
      } else {
        setToast({ message: 'Create a folder before adding lessons.', type: 'error' });
      }
    }
    setSearchParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newParam, loading]);

  const notify = (message, type = 'success') => setToast({ message, type });

  const handleSaved = (message) => {
    setFolderModal(null);
    setLessonModal(null);
    notify(message);
    load({ quiet: true });
  };

  const deleteFolder = async (folder) => {
    const confirmed = window.confirm(
      `Delete "${folder.title}"?\n\nThis also deletes ${folder.lessons.length} lesson(s) and all student progress for them. This cannot be undone.`
    );
    if (!confirmed) return;

    try {
      await api(`/admin/folders/${folder._id}`, { method: 'DELETE', token });
      notify('Folder deleted.');
      load({ quiet: true });
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const deleteLesson = async (lesson) => {
    const confirmed = window.confirm(
      `Delete "${lesson.title}"?\n\nStudent progress for this lesson will also be removed.`
    );
    if (!confirmed) return;

    try {
      await api(`/admin/lessons/${lesson._id}`, { method: 'DELETE', token });
      notify('Lesson deleted.');
      load({ quiet: true });
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const toggleFolder = (id) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-400/80">
            Content management
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-[1.7rem]">
            Folders & Lessons
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Create parts, add YouTube tutorials with custom names, and control the learning order.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => load()}
            className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-[11px] font-semibold text-zinc-300 transition hover:bg-white/[0.06]"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <button
            type="button"
            onClick={() => setFolderModal({ folder: null })}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-zinc-900 transition hover:bg-zinc-100"
          >
            <Plus size={14} /> New folder
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.06] px-4 py-3 text-xs text-rose-300">
          {error}
        </div>
      )}

      {loading && folders.length === 0 ? (
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-40 rounded-2xl bg-white/[0.04]" />
          ))}
        </div>
      ) : folders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.02] px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-300">
            <FolderIcon size={24} />
          </div>
          <h2 className="mt-4 text-sm font-bold text-white">No folders yet</h2>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-zinc-500">
            Create your first part. Then add YouTube lessons inside it. Students unlock parts in
            order as they complete each one.
          </p>
          <button
            type="button"
            onClick={() => setFolderModal({ folder: null })}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-zinc-900"
          >
            <Plus size={14} /> Create first folder
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {folders.map((folder, folderIndex) => {
            const theme = themeFor(folder.color);
            const slots = studentCount * folder.lessons.length;
            const completed = folder.lessons.reduce(
              (sum, lesson) => sum + (lesson.completedCount || 0),
              0
            );
            const percent = slots ? Math.round((completed / slots) * 100) : 0;
            const isOpen = expanded[folder._id] !== false;

            return (
              <section
                key={folder._id}
                className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.025]"
              >
                <div className={`h-0.5 bg-gradient-to-r ${theme.gradient}`} />

                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xl shadow-lg ${theme.gradient} ${theme.glow}`}
                  >
                    {folder.icon || folderIndex + 1}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                        Part {folderIndex + 1} · order {folder.order}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500">
                        <ListVideo size={11} /> {folder.lessons.length} lessons
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500">
                        <Users size={11} /> {studentCount} students
                      </span>
                    </div>
                    <h2 className="mt-1 text-base font-bold tracking-tight text-white">
                      {folder.title}
                    </h2>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-zinc-500">
                      {folder.description || 'No description.'}
                    </p>
                    <div className="mt-2 flex max-w-sm items-center gap-2">
                      <ProgressBar percent={percent} barClassName={theme.bar} />
                      <span className="shrink-0 text-[9px] font-semibold text-zinc-500">
                        {percent}% avg
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setLessonModal({ lesson: null, folderId: folder._id })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-2 text-[10px] font-semibold text-zinc-300 transition hover:bg-white/[0.07]"
                    >
                      <Plus size={12} /> Lesson
                    </button>
                    <button
                      type="button"
                      onClick={() => setFolderModal({ folder })}
                      title="Edit folder"
                      className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-2 text-zinc-400 transition hover:bg-white/[0.07] hover:text-white"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteFolder(folder)}
                      title="Delete folder"
                      className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-2 text-zinc-400 transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400"
                    >
                      <Trash2 size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFolder(folder._id)}
                      className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-2 text-zinc-400 transition hover:bg-white/[0.07]"
                      title={isOpen ? 'Collapse lessons' : 'Expand lessons'}
                    >
                      <ChevronDown
                        size={14}
                        className={`transition ${isOpen ? '' : '-rotate-90'}`}
                      />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-white/[0.05] bg-black/15 px-4 py-3 sm:px-5">
                    {folder.lessons.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <Video size={20} className="text-zinc-600" />
                        <p className="mt-2 text-[11px] text-zinc-500">
                          No lessons in this folder yet.
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setLessonModal({ lesson: null, folderId: folder._id })
                          }
                          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[10px] font-bold text-zinc-900"
                        >
                          <Plus size={12} /> Add first lesson
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {folder.lessons.map((lesson, lessonIndex) => (
                          <div
                            key={lesson._id}
                            className="flex flex-col gap-3 rounded-xl border border-white/[0.04] bg-white/[0.02] p-2.5 sm:flex-row sm:items-center"
                          >
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/[0.04] text-[10px] font-bold text-zinc-500">
                                {lessonIndex + 1}
                              </span>
                              <img
                                src={lesson.thumbnail}
                                alt=""
                                loading="lazy"
                                className="h-12 w-20 shrink-0 rounded-lg object-cover opacity-80"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-zinc-200">
                                  {lesson.title}
                                </p>
                                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[9px] text-zinc-500">
                                  {lesson.durationSeconds > 0 && (
                                    <span className="inline-flex items-center gap-1">
                                      <Clock size={9} /> {formatDuration(lesson.durationSeconds)}
                                    </span>
                                  )}
                                  <a
                                    href={lesson.youtubeUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-indigo-400/80 hover:text-indigo-300"
                                  >
                                    {lesson.videoId} <ExternalLink size={9} />
                                  </a>
                                  <span>order {lesson.order}</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex w-full shrink-0 items-center gap-3 sm:w-48">
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between text-[9px] text-zinc-600">
                                  <span>Students completed</span>
                                  <span className="font-semibold text-zinc-400">
                                    {lesson.completedCount}/{studentCount}
                                  </span>
                                </div>
                                <ProgressBar
                                  percent={lesson.completionRate}
                                  barClassName={theme.bar}
                                  className="mt-1"
                                />
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-auto">
                              <button
                                type="button"
                                onClick={() => setLessonModal({ lesson, folderId: folder._id })}
                                className="rounded-lg border border-white/[0.07] bg-white/[0.03] p-1.5 text-zinc-400 transition hover:bg-white/[0.07] hover:text-white"
                                title="Edit lesson"
                              >
                                <Pencil size={12} />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteLesson(lesson)}
                                className="rounded-lg border border-white/[0.07] bg-white/[0.03] p-1.5 text-zinc-400 transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400"
                                title="Delete lesson"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {folderModal && (
        <FolderForm
          initial={folderModal.folder}
          token={token}
          onClose={() => setFolderModal(null)}
          onSaved={handleSaved}
        />
      )}

      {lessonModal && (
        <LessonForm
          initial={lessonModal.lesson}
          presetFolderId={lessonModal.folderId}
          folders={folders}
          token={token}
          onClose={() => setLessonModal(null)}
          onSaved={handleSaved}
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
