import express from 'express';
import Folder from '../models/Folder.js';
import Lesson from '../models/Lesson.js';
import Progress from '../models/Progress.js';
import User from '../models/User.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { canonicalYoutubeUrl, extractVideoId } from '../utils/youtube.js';
import { buildJourney } from '../utils/journey.js';

const router = express.Router();
router.use(protect, adminOnly);

const FOLDER_COLORS = [
  'indigo',
  'violet',
  'emerald',
  'amber',
  'rose',
  'sky',
  'cyan',
  'orange',
];

const normalizeOrder = async (Model, filter, requestedOrder) => {
  const order = Number(requestedOrder);
  if (Number.isFinite(order)) return order;
  const last = await Model.findOne(filter).sort({ order: -1 }).select('order').lean();
  return last ? last.order + 1 : 0;
};

const toNumber = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

/* ------------------------------------------------------------------ */
/* Overview                                                            */
/* ------------------------------------------------------------------ */
router.get(
  '/overview',
  asyncHandler(async (req, res) => {
    const [students, folders, lessons, progressDocs] = await Promise.all([
      User.find({ role: 'student' }).sort({ createdAt: -1 }).lean(),
      Folder.find().sort({ order: 1, createdAt: 1 }).lean(),
      Lesson.find().sort({ order: 1, createdAt: 1 }).lean(),
      Progress.find().lean(),
    ]);

    const studentIds = new Set(students.map((student) => String(student._id)));
    const lessonIds = new Set(lessons.map((lesson) => String(lesson._id)));
    const progress = progressDocs.filter(
      (doc) => studentIds.has(String(doc.user)) && lessonIds.has(String(doc.lesson))
    );

    const totalSlots = students.length * lessons.length;
    const completedCount = progress.filter((doc) => doc.completed).length;
    const completionRate = totalSlots
      ? Math.round((completedCount / totalSlots) * 100)
      : 0;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const activeToday = new Set(
      progress
        .filter((doc) => doc.lastWatchedAt && new Date(doc.lastWatchedAt) >= startOfToday)
        .map((doc) => String(doc.user))
    ).size;

    const progressByUser = new Map();
    const progressByLesson = new Map();
    for (const doc of progress) {
      const userKey = String(doc.user);
      if (!progressByUser.has(userKey)) {
        progressByUser.set(userKey, { completed: 0, watchedSeconds: 0, lastWatchedAt: null });
      }
      const userStats = progressByUser.get(userKey);
      if (doc.completed) userStats.completed += 1;
      userStats.watchedSeconds += doc.watchedSeconds || 0;
      if (
        doc.lastWatchedAt &&
        (!userStats.lastWatchedAt ||
          new Date(doc.lastWatchedAt) > new Date(userStats.lastWatchedAt))
      ) {
        userStats.lastWatchedAt = doc.lastWatchedAt;
      }

      const lessonKey = String(doc.lesson);
      if (!progressByLesson.has(lessonKey)) {
        progressByLesson.set(lessonKey, { completed: 0, watchedSeconds: 0 });
      }
      const lessonStats = progressByLesson.get(lessonKey);
      if (doc.completed) lessonStats.completed += 1;
      lessonStats.watchedSeconds += doc.watchedSeconds || 0;
    }

    const folderStats = folders.map((folder) => {
      const folderLessons = lessons.filter(
        (lesson) => String(lesson.folder) === String(folder._id)
      );
      const slots = students.length * folderLessons.length;
      const completed = folderLessons.reduce((sum, lesson) => {
        return sum + (progressByLesson.get(String(lesson._id))?.completed || 0);
      }, 0);
      return {
        _id: folder._id,
        title: folder.title,
        icon: folder.icon,
        color: folder.color,
        lessons: folderLessons.length,
        completed,
        completionRate: slots ? Math.round((completed / slots) * 100) : 0,
      };
    });

    const recentStudents = students.slice(0, 5).map((student) => {
      const stats = progressByUser.get(String(student._id)) || {
        completed: 0,
        watchedSeconds: 0,
        lastWatchedAt: null,
      };
      return {
        _id: student._id,
        name: student.name,
        email: student.email,
        createdAt: student.createdAt,
        completedLessons: stats.completed,
        percent: lessons.length
          ? Math.round((stats.completed / lessons.length) * 100)
          : 0,
        watchedSeconds: Math.round(stats.watchedSeconds),
        lastWatchedAt: stats.lastWatchedAt,
      };
    });

    res.json({
      totals: {
        students: students.length,
        folders: folders.length,
        lessons: lessons.length,
        completionRate,
        activeToday,
        watchedSeconds: Math.round(
          progress.reduce((sum, doc) => sum + (doc.watchedSeconds || 0), 0)
        ),
      },
      folderStats,
      recentStudents,
    });
  })
);

/* ------------------------------------------------------------------ */
/* Students & their progress                                           */
/* ------------------------------------------------------------------ */
router.get(
  '/students',
  asyncHandler(async (req, res) => {
    const [students, lessons, progressDocs] = await Promise.all([
      User.find({ role: 'student' }).sort({ createdAt: -1 }).lean(),
      Lesson.find().select('_id').lean(),
      Progress.find().lean(),
    ]);

    const studentIds = new Set(students.map((student) => String(student._id)));
    const lessonIds = new Set(lessons.map((lesson) => String(lesson._id)));
    const progress = progressDocs.filter(
      (doc) => studentIds.has(String(doc.user)) && lessonIds.has(String(doc.lesson))
    );

    const byUser = new Map();
    for (const doc of progress) {
      const key = String(doc.user);
      if (!byUser.has(key)) {
        byUser.set(key, { completed: 0, watchedSeconds: 0, lastWatchedAt: null });
      }
      const stats = byUser.get(key);
      if (doc.completed) stats.completed += 1;
      stats.watchedSeconds += doc.watchedSeconds || 0;
      if (
        doc.lastWatchedAt &&
        (!stats.lastWatchedAt || new Date(doc.lastWatchedAt) > new Date(stats.lastWatchedAt))
      ) {
        stats.lastWatchedAt = doc.lastWatchedAt;
      }
    }

    const totalLessons = lessons.length;
    const data = students.map((student) => {
      const stats = byUser.get(String(student._id)) || {
        completed: 0,
        watchedSeconds: 0,
        lastWatchedAt: null,
      };
      return {
        _id: student._id,
        name: student.name,
        email: student.email,
        journeyTitle: student.journeyTitle,
        createdAt: student.createdAt,
        completedLessons: stats.completed,
        totalLessons,
        percent: totalLessons ? Math.round((stats.completed / totalLessons) * 100) : 0,
        watchedSeconds: Math.round(stats.watchedSeconds),
        lastWatchedAt: stats.lastWatchedAt,
      };
    });

    res.json({ students: data, totalLessons });
  })
);

router.get(
  '/students/:id',
  asyncHandler(async (req, res) => {
    const student = await User.findOne({ _id: req.params.id, role: 'student' }).lean();
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const journey = await buildJourney(student._id);
    res.json({ student, journey });
  })
);

router.delete(
  '/students/:id/progress',
  asyncHandler(async (req, res) => {
    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    await Progress.deleteMany({ user: student._id });
    res.json({ message: `Progress reset for ${student.name}.` });
  })
);

/* ------------------------------------------------------------------ */
/* Folders                                                             */
/* ------------------------------------------------------------------ */
router.get(
  '/folders',
  asyncHandler(async (req, res) => {
    const [folders, lessons, progressDocs, studentCount] = await Promise.all([
      Folder.find().sort({ order: 1, createdAt: 1 }).lean(),
      Lesson.find().sort({ order: 1, createdAt: 1 }).lean(),
      Progress.find().lean(),
      User.countDocuments({ role: 'student' }),
    ]);

    const completedByLesson = new Map();
    for (const doc of progressDocs) {
      if (!doc.completed) continue;
      const key = String(doc.lesson);
      completedByLesson.set(key, (completedByLesson.get(key) || 0) + 1);
    }

    const data = folders.map((folder) => {
      const folderLessons = lessons
        .filter((lesson) => String(lesson.folder) === String(folder._id))
        .map((lesson) => ({
          ...lesson,
          thumbnail: `https://i.ytimg.com/vi/${lesson.videoId}/hqdefault.jpg`,
          completedCount: completedByLesson.get(String(lesson._id)) || 0,
          completionRate: studentCount
            ? Math.round(
                ((completedByLesson.get(String(lesson._id)) || 0) / studentCount) * 100
              )
            : 0,
        }));
      return { ...folder, lessons: folderLessons };
    });

    res.json({ folders: data, studentCount });
  })
);

router.post(
  '/folders',
  asyncHandler(async (req, res) => {
    const title = String(req.body.title || '').trim();
    if (!title) {
      return res.status(400).json({ message: 'Folder title is required.' });
    }

    const order = await normalizeOrder(Folder, {}, req.body.order);
    const color = FOLDER_COLORS.includes(req.body.color) ? req.body.color : 'indigo';

    const folder = await Folder.create({
      title,
      description: String(req.body.description || '').trim(),
      icon: String(req.body.icon || '📘').trim().slice(0, 8) || '📘',
      color,
      order,
    });

    res.status(201).json({ folder });
  })
);

router.put(
  '/folders/:id',
  asyncHandler(async (req, res) => {
    const folder = await Folder.findById(req.params.id);
    if (!folder) {
      return res.status(404).json({ message: 'Folder not found.' });
    }

    if (typeof req.body.title === 'string') {
      if (!req.body.title.trim()) {
        return res.status(400).json({ message: 'Folder title cannot be empty.' });
      }
      folder.title = req.body.title.trim();
    }
    if (typeof req.body.description === 'string') folder.description = req.body.description.trim();
    if (typeof req.body.icon === 'string' && req.body.icon.trim()) {
      folder.icon = req.body.icon.trim().slice(0, 8);
    }
    if (typeof req.body.color === 'string' && FOLDER_COLORS.includes(req.body.color)) {
      folder.color = req.body.color;
    }
    if (req.body.order !== undefined) folder.order = toNumber(req.body.order, folder.order);

    await folder.save();
    res.json({ folder });
  })
);

router.delete(
  '/folders/:id',
  asyncHandler(async (req, res) => {
    const folder = await Folder.findById(req.params.id);
    if (!folder) {
      return res.status(404).json({ message: 'Folder not found.' });
    }

    await Promise.all([
      Lesson.deleteMany({ folder: folder._id }),
      Progress.deleteMany({ folder: folder._id }),
      folder.deleteOne(),
    ]);

    res.json({ message: 'Folder and its lessons were deleted.' });
  })
);

/* ------------------------------------------------------------------ */
/* Lessons                                                             */
/* ------------------------------------------------------------------ */
router.post(
  '/lessons',
  asyncHandler(async (req, res) => {
    const folderId = req.body.folder;
    const title = String(req.body.title || '').trim();
    const youtubeUrl = String(req.body.youtubeUrl || req.body.url || '').trim();

    if (!folderId || !title || !youtubeUrl) {
      return res.status(400).json({ message: 'Folder, title and YouTube URL are required.' });
    }

    const folder = await Folder.findById(folderId);
    if (!folder) {
      return res.status(404).json({ message: 'Folder not found.' });
    }

    const videoId = extractVideoId(youtubeUrl);
    if (!videoId) {
      return res.status(400).json({ message: 'Please enter a valid YouTube video URL.' });
    }

    const order = await normalizeOrder(Lesson, { folder: folder._id }, req.body.order);

    const lesson = await Lesson.create({
      folder: folder._id,
      title,
      description: String(req.body.description || '').trim(),
      youtubeUrl: canonicalYoutubeUrl(videoId),
      videoId,
      order,
      durationSeconds: Math.max(0, toNumber(req.body.durationSeconds, 0)),
    });

    res.status(201).json({ lesson });
  })
);

router.put(
  '/lessons/:id',
  asyncHandler(async (req, res) => {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found.' });
    }

    const folderChanged =
      req.body.folder && String(req.body.folder) !== String(lesson.folder);

    if (folderChanged) {
      const folder = await Folder.findById(req.body.folder);
      if (!folder) {
        return res.status(404).json({ message: 'Folder not found.' });
      }
      lesson.folder = folder._id;
    }

    if (typeof req.body.title === 'string') {
      if (!req.body.title.trim()) {
        return res.status(400).json({ message: 'Lesson title cannot be empty.' });
      }
      lesson.title = req.body.title.trim();
    }
    if (typeof req.body.description === 'string') {
      lesson.description = req.body.description.trim();
    }

    const url = req.body.youtubeUrl || req.body.url;
    if (typeof url === 'string' && url.trim()) {
      const videoId = extractVideoId(url);
      if (!videoId) {
        return res.status(400).json({ message: 'Please enter a valid YouTube video URL.' });
      }
      lesson.youtubeUrl = canonicalYoutubeUrl(videoId);
      lesson.videoId = videoId;
    }

    if (req.body.order !== undefined) lesson.order = toNumber(req.body.order, lesson.order);
    if (req.body.durationSeconds !== undefined) {
      lesson.durationSeconds = Math.max(0, toNumber(req.body.durationSeconds, 0));
    }

    await lesson.save();

    if (folderChanged) {
      await Progress.updateMany({ lesson: lesson._id }, { folder: lesson.folder });
    }

    res.json({ lesson });
  })
);

router.delete(
  '/lessons/:id',
  asyncHandler(async (req, res) => {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found.' });
    }

    await Promise.all([
      Progress.deleteMany({ lesson: lesson._id }),
      lesson.deleteOne(),
    ]);

    res.json({ message: 'Lesson deleted.' });
  })
);

export default router;
