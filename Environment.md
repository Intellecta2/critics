# Local development

Use Node 24.12 or later in the 24.x line. Install each package from its own lockfile with `npm ci`.

In `backend`, copy `.env.example` to `.env`. Set `MONGODB_URI` to a read-only application credential and `MONGODB_DB` to `critics`. Run `npm run dev`. The API listens on localhost port 3001 by default.

In `my-app`, run `npm run dev`. Vite opens port 5173 and proxies `/api` to the backend. Guest browsing and the bundled catalog work before the API connects.

Firebase's public web configuration lives in `my-app/src/config/firebase.js`. Email/password and Google sign-in use the configured Firebase project. Private database credentials belong in the backend environment only. For a separate deployment, register its domain in Firebase and review the per-user watchlist rules in `firestore.rules`.

Run `npm test` in each package. Run `npm run build` in `my-app` for a production build.
