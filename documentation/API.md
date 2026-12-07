# JalaRaksha 2026 API

Base URL: `http://localhost:5000/api`

## Authentication
- `POST /auth/register` - public registration as `VIEWER`
- `POST /auth/login` - returns JWT token and user
- `POST /auth/logout` - protected logout acknowledgment
- `GET /auth/me` - authenticated user

Send `Authorization: Bearer <token>` for protected endpoints.

## Users
Administrator only:
- `GET /users`
- `POST /users`
- `PUT /users/:id`
- `PATCH /users/:id/deactivate`

## Sources and readings
- `GET /sources`
- `POST /sources`
- `PUT /sources/:id`
- `GET /readings`
- `POST /readings`
- `PUT /readings/:id`

## Analysis
- `POST /analysis/analyze`
- `GET /analysis/history?page=1&limit=10&status=WARNING`

## Dashboard and reports
- `GET /dashboard`
- `GET /reports/export` - authenticated CSV download

## Alerts
- `GET /alerts`
- `PATCH /alerts/:id`
- `POST /alerts/:id/notes`
- `POST /alerts/:id/actions`
- `PATCH /actions/:id`
