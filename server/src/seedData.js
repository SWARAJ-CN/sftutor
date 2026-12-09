import User from './models/User.js';
import Folder from './models/Folder.js';
import Lesson from './models/Lesson.js';
import Progress from './models/Progress.js';

/**
 * Seed the database with the admin and demo student accounts.
 *
 * Course content (folders + lessons) is intentionally NOT seeded: every video
 * shown in the app must be added by an admin from the admin panel.
 * Existing data is left untouched unless force = true.
 */
export async function seedDatabase({ force = false } = {}) {
  if (force) {
    await Promise.all([
      Progress.deleteMany({}),
      Lesson.deleteMany({}),
      Folder.deleteMany({}),
      User.deleteMany({}),
    ]);
    console.log('🧹 Existing data cleared.');
  }

  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    console.log('🌱 Seed skipped — database already contains users.');
    return { skipped: true };
  }

  const admin = await User.create({
    name: process.env.ADMIN_NAME || 'DevJourney Admin',
    email: (process.env.ADMIN_EMAIL || 'admin@devjourney.com').toLowerCase(),
    password: process.env.ADMIN_PASSWORD || 'Admin@123',
    role: 'admin',
    journeyTitle: 'DevJourney Admin',
    avatarColor: 'violet',
  });

  const student = await User.create({
    name: process.env.DEMO_STUDENT_NAME || 'Demo Student',
    email: (process.env.DEMO_STUDENT_EMAIL || 'student@devjourney.com').toLowerCase(),
    password: process.env.DEMO_STUDENT_PASSWORD || 'Student@123',
    role: 'student',
    journeyTitle: 'Full-Stack Developer Journey',
    avatarColor: 'emerald',
  });

  console.log('🌱 Seed complete.');
  console.log(`   Admin   → ${admin.email} / ${process.env.ADMIN_PASSWORD || 'Admin@123'}`);
  console.log(
    `   Student → ${student.email} / ${process.env.DEMO_STUDENT_PASSWORD || 'Student@123'}`
  );
  console.log('   No lessons were seeded — add videos from the admin panel.');

  return { skipped: false };
}
