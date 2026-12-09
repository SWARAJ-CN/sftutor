import express from 'express';
import Lesson from '../models/Lesson.js';
import Progress from '../models/Progress.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildJourney, findLessonInJourney } from '../utils/journey.js';

const router = express.Router();

const COMPLETION_PERCENT = Number(process.env.COMPLETION_PERCENT || 90);
const MAX_HEARTBEAT_DELTA = Number(process.env.MAX_HEARTBEAT_DELTA || 12);

/**
 * Watch-progress heartbeat.
 * The player sends the current position and how many seconds were actually
 * played since the previous heartbeat (capped server-side so seeking cannot
 * fake watch time). A lesson completes at 90% watched.
 */
router.post(
  '/:lessonId',
  protect,
  asyncHandler(async (req, res) => {
    const lessonNode = await findLessonInJourney(req.user._id, req.params.lessonId);
    if (!lessonNode) {
      return res.status(404).json({ message: 'Lesson not found.' });
    }
    if (!lessonNode.unlocked) {
      return res.status(403).json({
        message: 'This lesson is locked. Complete the previous lesson first.',
      });
    }

    const lesson = await Lesson.findById(lessonNode._id);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found.' });
    }

    const positionRaw = Number(req.body.position);
    const durationRaw = Number(req.body.duration);
    const deltaRaw = Number(req.body.delta);
    const playing = req.body.playing !== false;

    const position = Number.isFinite(positionRaw) ? Math.max(0, positionRaw) : 0;
    const reportedDuration = Number.isFinite(durationRaw) ? Math.max(0, durationRaw) : 0;
    const delta = Number.isFinite(deltaRaw)
      ? Math.max(0, Math.min(deltaRaw, MAX_HEARTBEAT_DELTA))
      : 0;

    // The client is the source of truth for the real video duration. Store it so
    // admins and other students get an accurate duration before watching.
    if (reportedDuration > 0) {
      const difference = Math.abs((lesson.durationSeconds || 0) - reportedDuration);
      if (!lesson.durationSeconds || difference > 2) {
        lesson.durationSeconds = Math.round(reportedDuration);
        await lesson.save();
      }
    }

    const duration = reportedDuration || lesson.durationSeconds || 0;

    let progress = await Progress.findOne({
      user: req.user._id,
      lesson: lesson._id,
    });

    if (!progress) {
      progress = new Progress({
        user: req.user._id,
        lesson: lesson._id,
        folder: lesson.folder,
        durationSeconds: Math.round(duration),
      });
    }

    const previouslyCompleted = progress.completed;
    const watched = Math.min(
      duration > 0 ? duration : Number.MAX_SAFE_INTEGER,
      (progress.watchedSeconds || 0) + (playing ? delta : 0)
    );

    progress.watchedSeconds = Math.round(watched * 100) / 100;
    progress.durationSeconds = Math.round(duration);
    progress.furthestPosition = Math.max(
      progress.furthestPosition || 0,
      Math.round(position)
    );
    progress.lastPosition = Math.round(position);
    progress.percent =
      duration > 0
        ? Math.min(100, Math.round((watched / duration) * 100))
        : progress.percent || 0;
    progress.lastWatchedAt = new Date();

    if (!progress.completed && progress.percent >= COMPLETION_PERCENT) {
      progress.completed = true;
      progress.completedAt = new Date();
      progress.percent = 100;
    }

    await progress.save();

    res.json({
      progress: {
        watchedSeconds: Math.round(progress.watchedSeconds),
        durationSeconds: progress.durationSeconds,
        furthestPosition: progress.furthestPosition,
        lastPosition: progress.lastPosition,
        percent: progress.percent,
        completed: progress.completed,
        completedAt: progress.completedAt,
        lastWatchedAt: progress.lastWatchedAt,
      },
      newlyCompleted: !previouslyCompleted && progress.completed,
      completed: progress.completed,
    });
  })
);

// Compact progress summary for the current student.
router.get(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const journey = await buildJourney(req.user._id);
    res.json({ summary: journey.summary, folders: journey.folders });
  })
);

export default router;
