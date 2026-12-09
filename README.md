# DevJourney LMS

A full-stack **learning management system** for self-paced developer journeys. Admins publish YouTube tutorials inside ordered folders, students watch them and track their progress, and every part unlocks only after the previous one is completed.

The project contains three apps:

| App | Port | Purpose |
| --- | --- | --- |
| `server` | 5000 | Express + MongoDB REST API (auth, folders, lessons, progress, admin) |
| `client` | 5173 | Student app — register/login, journey, video player, progress |
| `admin` | 5174 | Admin panel — manage folders/lessons and view every student's progress |

---

## ✨ Features

### Student app
- Register and login with JWT authentication
- Personal "My Journey" dashboard and editable journey title
- Sequential learning path: parts unlock one after another
- Lessons unlock only after the previous lesson is completed
- YouTube player with automatic watch-progress tracking
- Live progress bar, watched time, completion status and next-lesson unlock
- Resume a video from the last saved position
- Completion at **90% watched** (real playback time, not just opening the page)
- Desktop sidebar + mobile drawer, responsive dark UI

### Admin panel
- Separate admin login (student accounts are rejected)
- Overview dashboard: students, lessons, completion rate, active today, watch time
- Folder (part) CRUD with custom title, description, emoji icon, colour and order
- Lesson CRUD: paste any YouTube URL and give it a **custom tutorial name**
- YouTube URL validation + thumbnail preview, auto video-id extraction
- See how many students completed each lesson and each folder
- Student list with search, overall progress, watch time and last activity
- Per-student detail: every folder/lesson, locked state, percent watched, completion dates
- Reset a student's progress when needed

### Backend
- MongoDB + Mongoose models: `User`, `Folder`, `Lesson`, `Progress`
- JWT auth with `student` / `admin` roles
- Server-side unlock enforcement (locked lessons return `403`)
- Heartbeat progress API that caps fake watch-time jumps caused by seeking
- Auto-seeds the admin and demo student accounts on first run — course content starts empty
- No file storage needed — tutorials are stored as YouTube links

---

## 🗂 Project structure

```
Dev_journey/
├── package.json            # root helper scripts
├── README.md
├── server/
│   ├── .env                # local environment (already configured)
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── index.js        # Express app + startup
│       ├── config/db.js    # MongoDB (Atlas or local) connection
│       ├── models/         # User, Folder, Lesson, Progress
│       ├── middleware/     # JWT protect + adminOnly
│       ├── routes/         # auth, folders, progress, admin
│       ├── utils/          # journey builder, YouTube helpers
│       ├── seedData.js     # admin/student accounts only
│       ├── seed.js         # npm run seed
│       └── ensureAdmin.js  # npm run admin:reset
├── client/                 # student React app (Vite + Tailwind v4)
│   └── src/
│       ├── context/        # AuthContext, JourneyContext
│       ├── components/     # layout, player, progress, icons
│       ├── pages/          # Login, Register, Dashboard, Folder, Lesson, Journey
│       └── lib/            # API wrapper, formatters, themes
└── admin/                  # admin React app (Vite + Tailwind v4)
    └── src/
        ├── context/        # admin AuthContext
        ├── components/     # layout, modal, toast, progress, icons
        ├── pages/          # Login, Overview, Folders, Students
        └── lib/            # API, formatters, YouTube parsing
```

---

## ✅ Prerequisites

- **Node.js 20.19+** (recommended: Node 22 LTS or newer; tested with Node 24)
- **MongoDB** — either a MongoDB Atlas cluster (recommended) or a local instance
- npm 10+

### MongoDB (Atlas or local)

The API reads its connection string from `MONGODB_URI` in `server/.env`.

**MongoDB Atlas (recommended):** create a free cluster, then put its connection
string in `server/.env`:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/dev_journey
```

Allow your IP in Atlas → *Network Access*, and URL-encode special characters in
the password (for example `@` → `%40`).

**Local MongoDB:** start the service and use the local URI.

```bash
sudo systemctl start mongod
# or:
mongod --dbpath ~/mongo-data --bind_ip 127.0.0.1 --port 27017
```

```env
MONGODB_URI=mongodb://127.0.0.1:27017/dev_journey
```

---

## 🚀 Quick start

### 1. Install dependencies

From the project root:

```bash
npm run install:all
```

Or install each app separately:

```bash
cd server && npm install
cd ../client && npm install
cd ../admin && npm install
```

### 2. Start the API

```bash
npm run dev:server
```

The server connects to the MongoDB instance in `MONGODB_URI` (Atlas or local), creates the database on first use, and **auto-seeds the admin and student accounts** when the database is empty. Folders and lessons are not seeded — add all videos from the admin panel.

- API health: http://localhost:5000/api/health

### 3. Start the student app

In a second terminal:

```bash
npm run dev:client
```

Open **http://localhost:5173**

### 4. Start the admin panel

In a third terminal:

```bash
npm run dev:admin
```

Open **http://localhost:5174**

> The Vite apps proxy `/api` to `http://localhost:5000`, so no extra CORS setup is needed in development.

---

## 🔑 Demo accounts

Created automatically by the seed on the first server start. Sign in by typing these credentials — there are no quick-login demo buttons:

| Role | Email | Password | App |
| --- | --- | --- | --- |
| Admin | `admin@devjourney.com` | `Admin@123` | http://localhost:5174 |
| Student | `student@devjourney.com` | `Student@123` | http://localhost:5173 |

The database starts with **no folders, lessons or progress** — the student journey fills up as the admin uploads videos.

### Change the admin password

Edit `server/.env`:

```env
ADMIN_EMAIL=admin@devjourney.com
ADMIN_PASSWORD=YourNewStrongPassword
```

Then run:

```bash
npm run admin:reset
```

This creates the admin if missing or updates the password if the account already exists. It does **not** delete other data.

### Re-seed everything (destructive)

```bash
npm run seed:force
```

This deletes all users, folders, lessons and progress, then recreates only the admin and demo student accounts.

> On a brand-new database you can also just start the server; seeding happens automatically.

---

## 🧠 How progress & locking work

### Locking rules

1. The first folder (part) is always unlocked.
2. A folder unlocks only after **every lesson** in the previous folder is complete.
3. Inside an unlocked folder, the first lesson is open.
4. Each following lesson unlocks after the previous lesson is complete.
5. Already-completed lessons stay viewable even if content is re-ordered later.
6. Unlocking is enforced on the server — opening a locked lesson URL directly returns `403` for progress updates.

### Watch tracking

- The student player sends a heartbeat **every 5 seconds** while the video is playing.
- Each heartbeat includes the current position, video duration and the number of seconds actually played since the last report.
- The server accepts at most **12 seconds** of playback per heartbeat, so seeking to the end cannot fake watch time.
- Progress is stored per `student + lesson` with:
  - `watchedSeconds` — accumulated real watch time
  - `durationSeconds` — real duration learned from the YouTube player
  - `furthestPosition` / `lastPosition` — for resume
  - `percent` and `completed`
- A lesson is marked complete at **90% watched**. The next lesson/folder unlocks automatically on the next journey fetch.
- Progress is written to MongoDB continuously, so refreshing the page keeps your place.

---

## 🔌 API reference

Base URL: `http://localhost:5000/api`

### Auth

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Create a student account |
| `POST` | `/auth/login` | Public | Login (returns JWT + user) |
| `GET` | `/auth/me` | Authenticated | Current user |
| `PUT` | `/auth/me` | Authenticated | Update name / journey title / avatar colour |
| `PUT` | `/auth/password` | Authenticated | Change password |

### Student

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/folders` | Student | Full journey with folders, lessons, lock state and progress |
| `GET` | `/folders/:id` | Student | One folder + journey summary |
| `POST` | `/progress/:lessonId` | Student | Watch heartbeat / update progress |
| `GET` | `/progress` | Student | Current summary + folders |

### Admin

All admin routes require an **admin** JWT.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/admin/overview` | Dashboard totals, folder performance, recent students |
| `GET` | `/admin/students` | All students with overall progress |
| `GET` | `/admin/students/:id` | One student's full journey/progress |
| `DELETE` | `/admin/students/:id/progress` | Reset a student's progress |
| `GET` | `/admin/folders` | Folders with lessons and completion counts |
| `POST` | `/admin/folders` | Create folder |
| `PUT` | `/admin/folders/:id` | Update folder |
| `DELETE` | `/admin/folders/:id` | Delete folder + its lessons + progress |
| `POST` | `/admin/lessons` | Add YouTube lesson |
| `PUT` | `/admin/lessons/:id` | Update lesson |
| `DELETE` | `/admin/lessons/:id` | Delete lesson + its progress |

### Example heartbeat

```bash
curl -X POST http://localhost:5000/api/progress/<lessonId> \
  -H "Authorization: Bearer <student-token>" \
  -H "Content-Type: application/json" \
  -d '{"position":125.4,"duration":300,"delta":5,"playing":true}'
```

---

## ⚙️ Environment variables

`server/.env` (see `server/.env.example`):

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `5000` | API port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/dev_journey` | MongoDB Atlas (`mongodb+srv://...`) or local connection string |
| `JWT_SECRET` | dev secret | **Change in production** |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `CLIENT_URL` | `http://localhost:5173,http://localhost:5174` | Comma-separated allowed CORS origins |
| `SEED_ON_START` | `true` | Seed the admin/student accounts when the database is empty |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | demo values | Seed admin account |
| `DEMO_STUDENT_NAME` / `DEMO_STUDENT_EMAIL` / `DEMO_STUDENT_PASSWORD` | demo values | Seed student account |
| `COMPLETION_PERCENT` | `90` | Percent watched required to complete |
| `MAX_HEARTBEAT_DELTA` | `12` | Max accepted seconds per heartbeat |

The front-end apps use the Vite proxy by default. To point at a different API URL, create `client/.env` or `admin/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🗃 Data model

| Model | Key fields |
| --- | --- |
| `User` | `name`, `email`, `password` (bcrypt), `role` (`student`/`admin`), `journeyTitle` |
| `Folder` | `title`, `description`, `icon`, `color`, `order` |
| `Lesson` | `folder`, `title` (custom name), `youtubeUrl`, `videoId`, `description`, `order`, `durationSeconds` |
| `Progress` | `user`, `lesson`, `folder`, `watchedSeconds`, `durationSeconds`, `lastPosition`, `furthestPosition`, `percent`, `completed`, `completedAt`, `lastWatchedAt` |

Every progress record is unique per student + lesson.

---

## 🛠 Production notes

- Change `JWT_SECRET` and the seeded admin password.
- Set `NODE_ENV=production` and `SEED_ON_START=false` after the first run.
- Restrict `CLIENT_URL` to your real domains.
- Build the front-ends with `npm run build` (outputs `client/dist`, `admin/dist`).
- Serve the built apps behind HTTPS and keep the API on a stable domain (set `VITE_API_URL` before building).
- Use MongoDB Atlas (or enable authentication on your local instance) and keep `server/.env` out of version control.
- The API currently accepts YouTube URLs only; no video files are stored on the server.

---

## 🧪 Troubleshooting

**`Could not connect to MongoDB`**
- Check `MONGODB_URI` in `server/.env`. It must start with `mongodb://` or `mongodb+srv://` (no `MONGO_URI=` prefix).
- **Atlas:** allow your IP in *Network Access*, verify the cluster hostname and user, and URL-encode special characters in the password.
- **Local:** make sure `mongod` is running and listening on `127.0.0.1:27017`.

**Admin login says "This account does not have admin access"**
- Use the seeded admin account, or run `npm run admin:reset` with your `ADMIN_*` values.

**A video shows "The owner disabled embedding"**
- Some YouTube videos cannot be embedded. Use a different URL, or click **Open on YouTube**. The lesson still tracks progress when watched in the embedded player; the direct link is a fallback.

**Port already in use**
- Change `PORT` in `server/.env` and update the Vite proxy targets in `client/vite.config.js` / `admin/vite.config.js`.

**Front-end changes not showing**
- Restart `npm run dev:client` / `npm run dev:admin`.
- Make sure only one Vite process is running per app.
# sftutor
