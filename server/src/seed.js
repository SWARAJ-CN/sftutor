import dotenv from 'dotenv';
import { connectDB, disconnectDB } from './config/db.js';
import { seedDatabase } from './seedData.js';

dotenv.config();

const force = process.argv.includes('--force');

try {
  await connectDB();
  await seedDatabase({ force });
  await disconnectDB();
  process.exit(0);
} catch (error) {
  console.error('Seed failed:', error.message);
  await disconnectDB().catch(() => {});
  process.exit(1);
}
