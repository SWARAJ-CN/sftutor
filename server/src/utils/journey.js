import Folder from '../models/Folder.js';
import Lesson from '../models/Lesson.js';
import Progress from '../models/Progress.js';

const lessonProgressShape = (progress) => {
  if (!progress) {
    return {
      watchedSeconds: 0,
      durationSeconds: 0,
      furthestPosition: 0,
      lastPosition: 0,
      percent: 0,
      completed: false,
      completedAt: null,
      lastWatchedAt: null,
    };
  }

  return {
    watchedSeconds: Math.round(progress.watchedSeconds || 0),
    durationSeconds: Math.round(progress.durationSeconds || 0),
    furthestPosition: Math.round(progress.furthestPosition || 0),
    lastPosition: Math.round(progress.lastPosition || 0),
    percent: Math.round(progress.percent || 0),
    completed: Boolean(progress.completed),
    completedAt: progress.completedAt,
    lastWatchedAt: progress.lastWatchedAt,
  };
};

/**
 * Build the complete ordered journey for a student.
 *
 * Unlock rules:
 *  - The first folder is unlocked.
 *  - A folder unlocks only after every lesson in the previous folder is complete.
 *  - The first lesson of an unlocked folder is open.
 *  - Each following lesson unlocks after the previous lesson is complete.
 *  - Completed lessons stay viewable even if folders are re-ordered later.
 */
export async function buildJourney(userId) {
  const [folders, lessons, progressDocs] = await Promise.all([
    Folder.find().sort({ order: 1, createdAt: 1 }).lean(),
    Lesson.find().sort({ order: 1, createdAt: 1 }).lean(),
    Progress.find({ user: userId }).lean(),
  ]);

  const progressByLesson = new Map(
    progressDocs.map((doc) => [String(doc.lesson), doc])
  );
  const lessonsByFolder = new Map();
  for (const lesson of lessons) {
    const key = String(lesson.folder);
    if (!lessonsByFolder.has(key)) lessonsByFolder.set(key, []);
    lessonsByFolder.get(key).push(lesson);
  }

  let previousFolderComplete = true;
  let watchedSecondsTotal = 0;
  let completedLessonsTotal = 0;
  let continueLesson = null;
  const builtFolders = [];
  const flatLessons = [];

  for (const folder of folders) {
    const folderLessons = lessonsByFolder.get(String(folder._id)) || [];
    const folderUnlocked = previousFolderComplete;
    let previousLessonComplete = true;

    const mappedLessons = folderLessons.map((lesson, index) => {
      const rawProgress = progressByLesson.get(String(lesson._id));
      const progress = lessonProgressShape(rawProgress);
      const completed = Boolean(progress.completed);
      const unlocked =
        completed || (folderUnlocked && (index === 0 || previousLessonComplete));

      const node = {
        _id: lesson._id,
        folder: folder._id,
        title: lesson.title,
        description: lesson.description,
        youtubeUrl: lesson.youtubeUrl,
        videoId: lesson.videoId,
        order: lesson.order,
        durationSeconds: lesson.durationSeconds,
        thumbnail: `https://i.ytimg.com/vi/${lesson.videoId}/hqdefault.jpg`,
        progress,
        completed,
        unlocked,
        locked: !unlocked,
      };

      previousLessonComplete = previousLessonComplete && completed;
      watchedSecondsTotal += progress.watchedSeconds;
      if (completed) completedLessonsTotal += 1;
      if (!continueLesson && unlocked && !completed) continueLesson = node;

      flatLessons.push(node);
      return node;
    });

    const completedCount = mappedLessons.filter((lesson) => lesson.completed).length;
    const totalLessons = mappedLessons.length;
    const folderCompleted = totalLessons > 0 && completedCount === totalLessons;
    const percent = totalLessons
      ? Math.round((completedCount / totalLessons) * 100)
      : 0;

    builtFolders.push({
      _id: folder._id,
      title: folder.title,
      description: folder.description,
      icon: folder.icon,
      color: folder.color,
      order: folder.order,
      createdAt: folder.createdAt,
      lessons: mappedLessons,
      unlocked: folderUnlocked,
      locked: !folderUnlocked,
      completed: folderCompleted,
      completedCount,
      totalLessons,
      percent,
    });

    // An empty folder must not block the rest of the journey.
    previousFolderComplete = totalLessons === 0 ? previousFolderComplete : folderCompleted;
  }

  const totalLessons = flatLessons.length;
  const totalFolders = builtFolders.length;
  const completedFolders = builtFolders.filter((folder) => folder.completed).length;
  const percent = totalLessons
    ? Math.round((completedLessonsTotal / totalLessons) * 100)
    : 0;

  return {
    folders: builtFolders,
    lessons: flatLessons,
    summary: {
      totalFolders,
      completedFolders,
      totalLessons,
      completedLessons: completedLessonsTotal,
      watchedSeconds: Math.round(watchedSecondsTotal),
      percent,
      continueLesson: continueLesson
        ? {
            _id: continueLesson._id,
            title: continueLesson.title,
            folderId: continueLesson.folder,
            videoId: continueLesson.videoId,
            progress: continueLesson.progress,
          }
        : null,
    },
  };
}

export async function findLessonInJourney(userId, lessonId) {
  const journey = await buildJourney(userId);
  return journey.lessons.find((lesson) => String(lesson._id) === String(lessonId)) || null;
}
