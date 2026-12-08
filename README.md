# JalaRaksha 2026

Full-stack water quality monitoring application using React, Express, and PostgreSQL.

## Setup

Backend:

```powershell
cd backend
npm install
npm start
```

Configure `backend/.env` with database and JWT settings. Database settings support `DATABASE_URL` (recommended for Neon) or `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` (or equivalent `PG*` names).

Frontend:

```powershell
cd frontend
npm install
npm start
```

For local development, the frontend defaults to `http://localhost:5000/api`.
Production builds must set `REACT_APP_API_URL`; see the
[cloud deployment guide](documentation/DEPLOYMENT.md).

## Cloud deployment

See [documentation/DEPLOYMENT.md](documentation/DEPLOYMENT.md) for the Neon
schema-only setup, Render environment configuration, Vercel SPA routing, and
deployment order. Cloud resources must be created and connected manually; this
change does not create resources or deploy the application.

## Application access and language

The application verifies the current account through `/api/auth/me` and enforces
role permissions on the API using the active role stored in PostgreSQL:

| Role | Available modules |
| --- | --- |
| ADMIN | Dashboard, user management, sources, readings, analysis, history, alerts, reports |
| OPERATOR | Dashboard, sources, readings, analysis, history, alerts |
| REVIEWER | Dashboard, history, alerts, reports |
| VIEWER | Dashboard, read-only sources, readings, history, reports |

Use the language selector to switch between English and Telugu. The choice is
saved in browser storage and applies without a page reload.

## Database migration

Run `backend/database/complete_module_migration.sql` through a PostgreSQL migration tool if it has not already been applied. The migration is additive and uses `CREATE TABLE IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS`; it does not delete or truncate data.
