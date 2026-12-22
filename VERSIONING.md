# Version control and releases

## Authoritative working copy

`/Users/lionelfullheart/Downloads/LABORATORY/FULLHEART LIMITED/PUBLIC FULLHEART OS/fullheart-website`

Remote: `https://github.com/LionelFullheart/fullheart-site.git`.
Temporary folders such as `/tmp/fullheart-history-release` are historical working artifacts, not the source of truth.

## Branches and checkpoints

- `development`: current local product work. Commit completed changes here with a concrete description.
- `origin/main`: latest fetched production source; pushing main triggers Vercel production. Publish only with release authorization.
- `archive/pre-reconciliation-2aa6bbd`: original local branch head retained before reconciliation.
- `production/about-aaecabd`: last verified production release before the clock change.
- `checkpoint/clock-layout-01`: first local clock and compact-header checkpoint; not a production release.

Before a checkpoint: inspect `git status`, review `git diff`, stage named files, then commit. Avoid blind `git add .`.
Before release: fetch origin, review the exact change set, run `npm run build`, verify the local UI, obtain production authorization, and publish the reviewed commit. Tag the successfully verified release with a unique `production/<name>-<short-sha>` annotated tag.

## Backups and private data

Git tracks application source and approved public assets. `.gitignore` excludes all `data/`, environment files, build output and dependencies. Local planning packets stay on disk and are locally excluded pending review.

`../VERSION_BACKUPS/` contains a restricted pre-reconciliation archive including original Git metadata, untracked source, configuration and local authoring records. It excludes regenerable dependencies/build output. Treat that archive as private; do not upload it to GitHub or a public site.

A Git bundle alongside the archive preserves all committed branches and tags. Bundles do not include later uncommitted changes or ignored data. Maintain a separate private backup for authoring data. This setup does not install an automatic backup scheduler.

## Recovery

Use `git log --all --oneline --decorate` and `git show <tag>` to inspect versions. Recover code into a separate folder with `git clone <bundle-path> <new-folder>`; do not overwrite the working tree. Restore private data from its private archive separately. A production rollback requires a reviewed release action, not just a local checkout.
