# Min Al-Bait admin API

This file is the dashboard route index. The backend contract is [docs/admin.md](admin.md).

## Base URL

`VITE_API_BASE_URL` already includes `/api/v1`.

Default: `https://min-albait.onrender.com/api/v1`

## Headers

Every request sends `Accept: application/json` and `Accept-Language: ar` or `en`.

Authenticated requests send `Authorization: Bearer <token>`.

Login is `POST /admin/login` and does not send a bearer token.

## Success and error shapes

Lists return `{ "data": [ ... ] }`. A single resource is the object itself.

Lists return every matching row. There is no page number.

Domain errors are `{ "message", "code" }`. Laravel validation `422` uses `{ "message", "errors" }`.

Show API `message` as returned.

## Auth

After login, and when restoring a stored token, call `GET /me`. Roles come from that response.

- `200` and `roles` includes `admin`: open the dashboard
- `403` or a missing `admin` role: clear the token and show that the account is not staff
- Any other failure: show the error

Logout is `POST /auth/logout`.

## Route index

| Section | Routes | Screen |
| --- | --- | --- |
| Auth | `POST /admin/login`, `GET /me`, `POST /auth/logout` | Built |
| Overview | pending kitchens, pending top-ups, open reports | Built |
| Inbox | `GET /me/notifications`, `POST /me/notifications/{public_id}/read` | Built |
| Users | `GET /admin/users`, `GET /admin/users/{public_id}`, grant/revoke roles | Built |
| Kitchens | list, show, orders, approve, reject, suspend, unsuspend, direct credit | Built |
| Orders | `GET /admin/orders`, `GET /admin/orders/{public_id}` | Built |
| Cities | admin city list/create/update and fee tiers | Built |
| Dish categories | public list, admin create/update | Built |
| Cuisines | public list, admin create/update | Built |
| Payment methods | list, create, update | Built |
| Top-ups | list, confirm, reject | Built |
| Report categories | list, create, update | Built |
| Reports | list, show, update | Built |

Not in this version: ban or unban a user, an admin driver list, and editing app settings.

## Live host note

The live host now accepts `POST /admin/login` and the admin GET routes used by this dashboard. Lists currently return `{ "data": [] }` except users, which returns the live accounts.
