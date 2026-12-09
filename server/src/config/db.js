import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

/**
 * MongoDB connection string comes from MONGODB_URI (Atlas or local).
 * Falls back to a local instance when nothing is configured.
 */
const DEFAULT_URI = 'mongodb://127.0.0.1:27017/dev_journey';

/** Never print credentials that may be embedded in a MongoDB URI. */
function maskUri(uri) {
  return String(uri).replace(/\/\/([^@/]+)@/, '//<credentials>@');
}

function resolveUri() {
  let configured = String(process.env.MONGODB_URI || '').trim();

  // Tolerate common copy/paste mistakes such as
  // "MONGODB_URI=MONGO_URI=mongodb+srv://..." or a stray prefix.
  configured = configured.replace(/^(?:MONGODB_URI|MONGO_URI)\s*=\s*/i, '').trim();

  if (/^mongodb(\+srv)?:\/\//.test(configured)) return configured;

  if (configured) {
    console.warn('⚠️  Invalid MONGODB_URI — falling back to local MongoDB.');
  }
  return DEFAULT_URI;
}

/**
 * Connect to MongoDB using MONGODB_URI.
 */
export async function connectDB() {
  const uri = resolveUri();

  mongoose.set('strictQuery', true);

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 12000,
    });
    console.log(`✅ MongoDB connected → ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ Could not connect to MongoDB at ${maskUri(uri)}`);
    if (/mongodb\+srv:\/\//.test(uri)) {
      console.error(
        '   Atlas checks: IP allowlist on the cluster, correct username/password (URL-encode special chars), and an internet connection.'
      );
    } else {
      console.error('   Start MongoDB locally, e.g. `mongod --dbpath ./data`, then retry.');
    }
    throw error;
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
