# Deploying JalaRaksha2026

This guide prepares the repository for Neon PostgreSQL, Render, and Vercel.
It does not create cloud resources or upload local database records.

## Database review and fresh schema

The current SQL files are not a complete fresh-database setup:

- `backend/database/schema.sql` creates only `users`.
- `backend/database/analysis_schema.sql` creates `threshold_rules` and
  `analysis_results`.
- `backend/database/complete_module_migration.sql` adds users, alerts, notes,
  actions, and indexes, but assumes `water_sources`, `sensor_readings`, and
  `water_samples` already exist. It is not a standalone fresh schema.
- `backend/database/threshold_rules_seed.sql` inserts explicitly illustrative
  development values; its comments say they are not official water standards.

For a **new, empty Neon database**, run
[`backend/database/neon_schema.sql`](../backend/database/neon_schema.sql) once
in the Neon SQL Editor. It creates:

| Table | Columns |
| --- | --- |
| `users` | `id`, `name`, `email`, `password_hash`, `role`, `is_active`, `created_at`, `updated_at` |
| `water_sources` | `id`, `name`, `type`, `location`, `latitude`, `longitude`, `created_at` |
| `sensor_readings` | `id`, `source_id`, `ph`, `tds`, `turbidity`, `water_level`, `recorded_at` |
| `threshold_rules` | `id`, `parameter_code`, `parameter_name`, `unit`, `warning_min`, `warning_max`, `critical_min`, `critical_max`, `standard_reference`, `effective_from`, `effective_to`, `is_active`, `created_at` |
| `analysis_results` | `id`, `reading_id`, `source_id`, `overall_status`, `parameter_results` (JSONB), `analysis_notes`, `analyzed_at` |
| `alerts` | `id`, `analysis_id`, `source_id`, `parameter_code`, `severity`, `status`, `title`, `message`, `acknowledged_by`, `acknowledged_at`, `resolved_at`, `created_at`, `updated_at` |
| `inspection_notes` | `id`, `alert_id`, `user_id`, `note`, `created_at` |
| `corrective_actions` | `id`, `alert_id`, `user_id`, `action`, `status`, `created_at`, `completed_at` |

The schema creates primary keys on each `id`, and a unique constraint on
`users.email`. Checks constrain user roles to `ADMIN`, `OPERATOR`, `REVIEWER`,
or `VIEWER`; analysis status to `WITHIN_CONFIGURED_RANGE`, `WARNING`,
`CRITICAL`, or `UNKNOWN`; alert severity/status and corrective-action status to
the values used by the API; and threshold range/date ordering.

Foreign keys connect `sensor_readings.source_id` to `water_sources.id`,
`analysis_results.reading_id` to `sensor_readings.id`,
`analysis_results.source_id` to `water_sources.id`, `alerts.analysis_id` to
`analysis_results.id`, `alerts.source_id` to `water_sources.id`,
`alerts.acknowledged_by` to `users.id`, and each notes/actions row's `alert_id`
and `user_id` to `alerts.id` and `users.id`, respectively. Deleting an alert
cascades to its notes and actions. Other foreign keys use PostgreSQL's default
restrictive delete behavior.

Besides primary-key and unique-email indexes, the named indexes are
`idx_threshold_parameter`, `idx_analysis_reading`, `idx_analysis_source`,
`idx_analysis_status`, `idx_analysis_date`,
`idx_sensor_readings_source_date`, `idx_alert_status`, `idx_alert_severity`,
`idx_alert_source`, and `idx_alert_analysis`.

The fresh schema omits legacy `water_samples`: the current backend does not
query it, and the legacy migration assumes that table was created elsewhere.
The migration is additive and contains no `DROP`, `TRUNCATE`, or seed inserts.
It is for a fresh database; do not use it as an upgrade migration for an
existing database.

No local users, readings, sources, alerts, or other personal data should be
copied to Neon. The Render backend creates only the initial administrator from
the `ADMIN_*` environment variables. No demo account or sample water data is
included.

**Water analysis needs approved thresholds.** The current seed file is marked
as development-only and not an official standard, so do not run it in
production. With no active `threshold_rules`, analysis returns `UNKNOWN`.
Obtain approved threshold values and references from the responsible project
owner/regulatory source, then add those values to Neon before using analysis
results operationally. There is currently no threshold-management screen.

## Neon setup

1. Create a Neon project and a new database/branch for this deployment.
2. Open Neon’s SQL Editor and run `backend/database/neon_schema.sql`.
3. Copy the Neon connection string. Prefer Neon’s pooled connection string for
   the Render service and retain its `sslmode=require` query parameter.
4. Keep the connection string private; enter it only in Render’s environment
   settings. Never put it in this repository or in Vercel.

The backend uses `DATABASE_URL` when present. In production it enables TLS with
certificate verification (`rejectUnauthorized: true`). Do not work around a
certificate error by disabling verification; check that the Neon URL and
certificate chain are correct.

## Render backend

The root [`render.yaml`](../render.yaml) configures a Node web service with:

- Root directory: `backend`
- Build command: `npm ci`
- Start command: `npm start` (`node src/server.js`)
- Health check: `/api/health`

Render supplies `PORT`; the server listens on it. The health endpoint checks
PostgreSQL and returns HTTP 503 if the database is unavailable.

Create a Render Blueprint from the GitHub repository and supply these values
when prompted or in **Render → Environment**:

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` (set by the Blueprint) |
| `DATABASE_URL` | Neon connection string including `sslmode=require` |
| `JWT_SECRET` | Generated by the Blueprint; if entered manually, use a unique random value of at least 32 characters |
| `JWT_EXPIRES_IN` | `8h` (set by the Blueprint; optional application default is also `8h`) |
| `CORS_ORIGIN` | Exact Vercel production origin, e.g. `https://your-project.vercel.app`, with no trailing slash |
| `ADMIN_NAME` | Initial administrator’s display name |
| `ADMIN_EMAIL` | Initial administrator’s login email |
| `ADMIN_PASSWORD` | Strong, unique initial password |

Production startup intentionally fails if `DATABASE_URL`, `JWT_SECRET`,
`CORS_ORIGIN`, or the initial admin variables are missing. The production JWT
secret must also be at least 32 characters and cannot be the development-only
fallback. CORS permits only
the configured comma-separated exact origins (and non-browser requests with
no `Origin` header). It does not allow every Vercel preview URL automatically.
Production origins must be exact HTTPS origins with no trailing slash. If you
use a stable preview domain, add that exact origin to `CORS_ORIGIN`.

The initial admin password is hashed before insertion. If an account with
`ADMIN_EMAIL` already exists but is not an `ADMIN`, startup stops rather than
silently changing its role.

## Vercel frontend

Create a Vercel project for this repository and set **Root Directory** to
`frontend`. Vercel will detect Create React App, run its production build, and
publish the `build` directory. The
[`frontend/vercel.json`](../frontend/vercel.json) rewrite sends client-side
routes to `index.html`, so refreshing a route such as `/history` works.

Set this Vercel **Production** environment variable:

| Variable | Value |
| --- | --- |
| `REACT_APP_API_URL` | `https://<your-render-service>.onrender.com/api` |

It must include `/api`. The frontend refuses to silently fall back to
`localhost` in a production build; without this variable, API actions report a
configuration error. `frontend/.env.example` shows the expected format. CRA
embeds this value at build time, so redeploy Vercel after changing it.

## Deployment order

The Vercel origin is needed by Render’s CORS allow-list, while Vercel needs the
Render URL for its API variable. Use this sequence:

1. Create Neon and run the fresh schema-only migration.
2. Create the Vercel project with root directory `frontend` and deploy once to
   obtain its production domain. The UI can load, but API actions will not work
   until the Render URL is configured.
3. Create the Render Blueprint. Enter the Neon URL, the exact Vercel origin,
   and the initial admin values. Let Render generate `JWT_SECRET`.
4. Wait for Render’s `/api/health` check to pass. Copy the Render service URL.
5. Set Vercel’s `REACT_APP_API_URL` to `<Render URL>/api`, then redeploy.
6. Open the Vercel site, sign in with the initial admin, and verify sources,
   readings, reports, and role restrictions. Refresh a nested route to verify
   the SPA rewrite.
7. Add approved threshold configuration before expecting useful analysis
   classifications. Do not import the illustrative development seed as an
   official standard.

## Secret handling

Use Render/Vercel dashboards for environment variables. The committed
`.env.example` files contain placeholders only. `.env` and `.env.*` are ignored
by Git (except the example templates); check `git status` before every commit.
Never add database URLs, passwords, JWT secrets, or admin credentials to SQL,
deployment YAML, frontend variables, or GitHub.
