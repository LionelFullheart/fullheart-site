# Public Fullheart OS

Fullheart Enterprises public operating system, built with Next.js.

This permanent folder is the authoritative development working copy. See [VERSIONING.md](VERSIONING.md) for checkpoints, releases and recovery.

## Run locally

- `npm ci` when dependencies need installing
- `npm run dev -- --hostname 127.0.0.1 --port 3099` for development
- `npm run build` to validate a release
- `VERCEL=1 npm start -- --hostname 127.0.0.1 --port 3099` to preview the built release using its public-record configuration

Only approved public records in `lib/released-publications.json` belong in releases. Local authoring data, private documents and identity registries stay outside Git. No live Revena connection is configured.
