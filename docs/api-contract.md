# GSM Hub API Contract

Project: GSM Hub · Version: 1.0 · Date: 2026-12-09

This file is the single source of truth for the API. The Zod schemas in
`backend/src/schemas.js` and the form rules in `frontend/src/lib/schemas.js` must match it.

## Conventions

- Base path: `/api`
- Success: `{ "data": ... }`. A logout returns `204` with no body.
- Error: `{ "error": { "code": "...", "message": "...", "details": [...] } }`
- Auth: httpOnly cookies `access_token` (15 min) and `refresh_token` (7 days, path `/api/auth`).
- Money is stored and sent in **cents** (integers).
- Roles: `customer` (default), `admin`.

## Endpoints

| Method | Path | Auth | Role | Body | Success | Errors |
|---|---|---|---|---|---|---|
| GET | `/api/health` | No | any | - | 200 `{status:"ok"}` | - |
| POST | `/api/auth/register` | No | any | `{name, email, password}` | 201 user | 400, 409, 429 |
| POST | `/api/auth/login` | No | any | `{email, password}` | 200 user | 400, 401, 429 |
| POST | `/api/auth/refresh` | Refresh cookie | any | - | 200 user | 401 |
| POST | `/api/auth/logout` | No | any | - | 204 | - |
| GET | `/api/auth/me` | Yes | any | - | 200 user | 401 |
| GET | `/api/services` | No | any | - | 200 `[service]` | - |
| POST | `/api/services` | Yes | admin | `{name, description, price_cents, is_active?}` | 201 service | 400, 401, 403 |
| PATCH | `/api/services/:id` | Yes | admin | any subset of create fields | 200 service | 400, 401, 403, 404 |
| GET | `/api/inventory` | No | any | - | 200 `[item]` | - |
| POST | `/api/inventory` | Yes | admin | `{title, category, price_cents, stock}` | 201 item | 400, 401, 403 |
| PATCH | `/api/inventory/:id` | Yes | admin | any subset of create fields | 200 item | 400, 401, 403, 404 |
| POST | `/api/imei-requests` | Yes | any | `{imei, device_model?}` | 201 request | 400, 401 |
| GET | `/api/imei-requests` | Yes | any | - | 200 `[request]` (own; all for admin) | 401 |
| PATCH | `/api/imei-requests/:id` | Yes | admin | `{status?, admin_note?}` | 200 request | 400, 401, 403, 404 |

## Shapes

```json
user:    { "id": 1, "name": "Ann", "email": "ann@example.com", "role": "customer" }
service: { "id": 1, "name": "IMEI Check", "description": "...", "price_cents": 1500 }
item:    { "id": 1, "title": "Netflix Gift Card", "category": "Gift Cards", "price_cents": 1200, "stock": 25 }
request: { "id": 1, "imei": "490154203237518", "device_model": "Pixel 8", "status": "pending",
           "admin_note": null, "user_id": 2, "user_name": "Ann", "created_at": "...", "updated_at": "..." }
```

## Validation rules

- `name`: 2–80 characters (registration), `email`: valid email, lower-cased, max 254
- `password`: 8–128 characters
- `imei`: exactly 15 digits and a valid Luhn check digit
- `status`: `pending` | `in_progress` | `completed` | `rejected`
- `price_cents`: integer 0–100000000; `stock`: integer 0–1000000

## Change process

1. Change this file in a branch named `contract/<short-topic>`.
2. Update both Zod schema files in the same pull request.
3. Tag the team in the pull request. The change is merged only after both sides are updated.
