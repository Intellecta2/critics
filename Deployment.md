# Deployment and recovery

Vercel serves the React frontend from `my-app` on the original Critics domain. Render serves the API from `backend`. Both projects track the GitHub main branch. Vercel rewrites `/api/*` to Render before the SPA fallback. Render reads its port from the host and its Atlas URI from its existing secret environment.

## Diagnose a blank catalog

1. Open [database readiness](https://critics-core.vercel.app/api/health). A 503 means the service cannot currently read from its database connection. Compare with [Render directly](https://critics-f8yp.onrender.com/api/health).
2. Check that Render's current outbound CIDRs are listed in the correct Atlas project and that the database user can read the named database. Use the ranges shown by Render for this specific service. [Render and Atlas](https://render.com/docs/connect-to-mongodb-atlas)
3. Run `npm run verify -- https://critics-core.vercel.app` in `backend`. This checks the live catalog and its stable IDs through the public frontend. The working catalog is in `critics.contents`. Four demonstration titles indicate the wrong database.
4. If the frontend returns HTML at the API path, confirm that Vercel built the correct root with `my-app/vercel.json`. If an external publisher disables playback, remove or replace that specific entry with a verified source.
5. Roll back via a Git revert of the release or the host's previous deployment. The release needs no MongoDB data migration. Keep credentials in provider secret settings when rolling back.

## Catalog maintenance

Maintain publisher embeds in `my-app/src/data/features.json`, open films in `films.json`, and the public fallback in `catalog.json`. Test with `npm run verify -- https://critics-core.vercel.app --media` from `backend`. The optional seed command adds missing records by title and year. It is unnecessary for deployment to the existing database.

If a database password was shared, create a replacement application credential, update the Render secret, verify readiness and then retire the exposed credential after checking other consumers. Review historic metadata-provider keys as well.
