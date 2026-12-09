import 'dotenv/config';
import { connectDB, disconnectDB } from './config/db.js';
import User from './models/User.js';

/**
 * Create or reset the admin account using the ADMIN_* values from .env.
 * Usage: npm run admin:reset
 */
async function main() {
  const email = (process.env.ADMIN_EMAIL || 'admin@devjourney.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'Admin@123';
  const name = process.env.ADMIN_NAME || 'DevJourney Admin';

  await connectDB();

  let admin = await User.findOne({ email }).select('+password');
  if (admin) {
    admin.name = name;
    admin.role = 'admin';
    admin.password = password;
    await admin.save();
    console.log(`✅ Admin account updated → ${email}`);
  } else {
    admin = await User.create({ name, email, password, role: 'admin' });
    console.log(`✅ Admin account created → ${email}`);
  }

  console.log(`   Password: ${password}`);
  await disconnectDB();
}

main().catch(async (error) => {
  console.error('Could not create admin:', error.message);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
