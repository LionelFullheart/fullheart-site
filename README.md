# Public Fullheart OS

Fullheart Enterprises public website and development ledger, built with Next.js.

## Empty-ledger launch

Cloud deployments default to an empty ledger. The design and navigation are available, while demonstration entries, example routes and local saved records are not published. No live Revena integration is configured.

`LEDGER_LAUNCH_EMPTY=1` explicitly enables this mode locally. Cloud entry publishing remains disabled unless `LEDGER_LAUNCH_EMPTY=0` is intentionally configured after production storage and authorization review.

## Development

- `npm ci`
- `npm run dev`
- `npm run build`
- `npm start`

Local authoring tools are under `scripts/`; local data is excluded from Git and CLI deployment uploads. Existing form submissions use local filesystem storage and are disabled on Vercel until a durable backend is configured.

The public ledger API is read-only. Drafts, revision history and internal identity stores are not public API data. Current public record stages are Publication, In progress and Delivered.
