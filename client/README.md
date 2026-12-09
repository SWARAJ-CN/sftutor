# DevJourney · Student App

The student-facing React app for the DevJourney LMS.

See the [root README](../README.md) for full setup, features and API docs.

## Run

```bash
npm install
npm run dev
```

Opens at http://localhost:5173. The Vite dev server proxies `/api` to the backend at
http://localhost:5000, so start the server first:

```bash
cd ../server && npm run dev
```

## Demo account

```
student@devjourney.com / Student@123
```

## Scripts

- `npm run dev` — start Vite
- `npm run build` — production build to `dist/`
- `npm run preview` — preview the production build
- `npm run lint` — run oxlint
