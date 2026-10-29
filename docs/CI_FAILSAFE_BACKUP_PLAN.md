# CI/CD failsafe backup plan

## Why this exists

GitHub Actions is currently blocking every job before startup because the account has a billing/spending-limit hold. This is an infrastructure/account failure, not a code failure. The repository now includes a provider-independent GitLab CI pipeline so verification and a controlled Hostinger API deployment can continue without depending on GitHub-hosted runners.

## Backup platform

Use GitLab.com Free as the secondary runner. The free namespace quota is 400 compute minutes per month. Keep the repository mirrored to GitLab; do not move production credentials into the repository.

Create a GitLab project and mirror `Rayamit1010/techgeelstudio.com` to it. The committed `.gitlab-ci.yml` runs:

1. Social Autopilot tests and health checks.
2. Frontend content tests, TypeScript, focused lint, and static build.
3. Laravel Composer install, SQLite migration, PHPUnit, and the known-failure baseline gate.
4. A manual production API deployment job, disabled by default.

## Required GitLab variables

Add these as masked/protected project variables. Never commit them:

- `ENABLE_HOSTINGER_DEPLOY=true` only when the API deployment is intentionally enabled.
- `SFTP_HOST`, `SFTP_PORT`, `SFTP_USER`, and either `SFTP_KEY`/`SFTP_KEY_PATH` or `SFTP_PASSWORD` for `deploy_backend.py`.
- Any backend production credentials remain on Hostinger; the pipeline must not upload `.env` files.

The production job is manual and only appears for the default branch when `ENABLE_HOSTINGER_DEPLOY` is exactly `true`. This prevents an accidental fork or branch from deploying to production.

## Recovery sequence

1. Keep GitHub Actions disabled or failing; do not delete its workflow history.
2. Push the same commit to the GitLab mirror.
3. Run all three verification jobs.
4. If they pass, trigger `deploy_backend` manually from the protected default branch.
5. Verify `https://techgeekstudio.com/api/ping`, the SEO dashboard, and a public page.
6. Once GitHub billing is repaired, re-enable GitHub Actions and run one comparison pipeline before making it primary again.

## Manual emergency checks

From a machine with the repository dependencies installed:

```powershell
cd social-autopilot; npm ci; npm test; npm run health
cd ..\frontend; npm ci; npm run build
cd ..\backend; composer install; php artisan test
```

The manual path is a verification fallback only. It should not be used to store production credentials or bypass the protected deployment job.

