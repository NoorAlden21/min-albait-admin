# Admin panel API

This file is the contract for the React admin panel. Give this file to the admin client. Do not mix it with the Flutter customer, cook, or driver routes.

The admin is a normal account with the `admin` role. The panel logs in with a username and password, not with the Flutter OTP flow. After login, `GET /api/v1/me` must include `admin` in `roles`. Every other route below lives under `/api/v1/admin` and requires that role. A customer, cook, or driver token on these routes is `403` `role_forbidden`.

Do not call these from the admin panel:

- `GET /api/v1/kitchens` and `GET /api/v1/kitchens/{public_id}` — customer catalog, needs a customer address, hides pending and suspended kitchens
- `GET /api/v1/me/orders`, `GET /api/v1/me/kitchen`, `GET /api/v1/me/kitchen/orders` — the signed-in customer's or cook's own data
- `GET /api/v1/driver/orders` — the signed-in driver's jobs
- `POST /api/v1/orders` — placing food

The admin panel may call these shared reads, which are not under `/admin`:

- `POST /api/v1/auth/logout`, `POST /api/v1/auth/logout-all`
- `GET /api/v1/me`
- `GET /api/v1/cities` — active cities only
- `GET /api/v1/dish-categories`
- `GET /api/v1/cuisines`

Do not call `POST /api/v1/auth/otp` or `POST /api/v1/auth/verify` from the admin panel. Those are the Flutter phone login.

Base path is `/api/v1`.

```http
Authorization: Bearer {admin token}
Accept: application/json
Content-Type: application/json
```

Amounts in a request are integers of whole Syrian pounds. Amounts in a response are decimal strings such as `"8000.00"`. Times are ISO-8601 UTC. Lists return every matching row in `data`. There is no page number. Filters are query parameters.

## Login

No auth header. The Flutter apps still use phone OTP. The admin panel does not.

`POST /api/v1/admin/login`

| Field | Required | Type | Rules |
|---|---|---|---|
| `username` | yes | string | 1–40 characters. Stored lowercase. Letters, digits, and `_` |
| `password` | yes | string | The password set on the server |

```json
{
  "username": "admin",
  "password": "password"
}
```

### Response `200`

Same shape as OTP verify. Store `token`. Send it as `Authorization: Bearer {token}` on later calls.

```json
{
  "token": "1|plain-text-token",
  "token_type": "Bearer",
  "user": {
    "public_id": "6f1c0e3a-1b2c-4d5e-8f90-a1b2c3d4e5f6",
    "phone": "+963944000001",
    "name": "نور",
    "locale": "ar",
    "roles": ["customer", "admin"],
    "phone_verified_at": "2026-11-29T10:00:00.000000Z"
  }
}
```

Then `GET /api/v1/me`. If `roles` does not contain `admin`, this account cannot use the panel.

A wrong username or password is `422` `login_invalid`, `اسم المستخدم أو كلمة المرور غير صحيحة.` The same error is used when the username does not exist, so the panel cannot probe for accounts. A banned account is `403` `account_disabled`, `هذا الحساب موقوف.` Five failed attempts for that username and IP lock login for 15 minutes: `429` `login_rate_limited`, `محاولات كثيرة. انتظر قبل المحاولة مرة أخرى.`

There is no password-reset email. There is still no email on the account.

Deploy already runs `php artisan db:seed`. That creates the preview admin if it is missing, and resets it on every boot:

| Field | Value |
|---|---|
| Username | `admin` |
| Password | `password` |

The seeded account phone is `+963944000000`. The panel still logs in with the username, not the phone.

If a server shell is available, another admin can also be set after that phone already has an account:

```bash
php artisan user:grant-role 0944000001 admin
php artisan admin:set-login 0944000001 noura --password=the-admin-password
```

The phone must already have the `admin` role. Username is 3–40 characters: lowercase letters, digits, and `_`. Password is 8–72 characters. Running the command again replaces the username and password. Omit `--password` to type it hidden.

Logout is still `POST /api/v1/auth/logout` with the bearer token.

## Route map

| Method | Path | What it does |
|---|---|---|
| POST | `/admin/login` | Username and password. No token yet |
| GET | `/admin/users` | List accounts. Filter by role, phone, name, active |
| GET | `/admin/users/{public_id}` | One account |
| POST | `/admin/users/{public_id}/roles` | Grant `cook`, `driver`, `support`, or `admin` |
| DELETE | `/admin/users/{public_id}/roles/{role}` | Revoke one of those roles |
| GET | `/admin/kitchens` | List kitchens. Filter by status, city, name |
| GET | `/admin/kitchens/{public_id}` | One kitchen, owner, wallet, order count |
| GET | `/admin/kitchens/{public_id}/orders` | That kitchen's orders, with the same order filters |
| POST | `/admin/kitchens/{public_id}/approve` | Pending → approved, grants `cook` |
| POST | `/admin/kitchens/{public_id}/reject` | Pending → rejected |
| POST | `/admin/kitchens/{public_id}/suspend` | Approved → suspended |
| POST | `/admin/kitchens/{public_id}/unsuspend` | Suspended → approved |
| POST | `/admin/kitchens/{public_id}/topups` | Direct wallet credit |
| GET | `/admin/orders` | All orders. Filter by status, type, kitchen, date, delivery |
| GET | `/admin/orders/{public_id}` | One order |
| GET | `/admin/cities` | Every city, including inactive |
| POST | `/admin/cities` | Create a city |
| PATCH | `/admin/cities/{public_id}` | Rename or hide a city |
| GET | `/admin/cities/{public_id}/fee-tiers` | That city's fee bands |
| POST | `/admin/cities/{public_id}/fee-tiers` | Create a band |
| PATCH | `/admin/fee-tiers/{public_id}` | Edit a band |
| POST | `/admin/dish-categories` | Create a dish category |
| PATCH | `/admin/dish-categories/{public_id}` | Rename or reorder a category |
| POST | `/admin/cuisines` | Create a cuisine |
| PATCH | `/admin/cuisines/{public_id}` | Rename a cuisine |
| GET | `/admin/payment-methods` | Every top-up method, including inactive |
| POST | `/admin/payment-methods` | Create a method |
| PATCH | `/admin/payment-methods/{public_id}` | Edit a method |
| GET | `/admin/topups` | Cook top-up requests. Default `pending` |
| POST | `/admin/topups/{public_id}/confirm` | Confirm with the statement amount |
| POST | `/admin/topups/{public_id}/reject` | Reject a request |
| GET | `/admin/report-categories` | Every report category, including inactive |
| POST | `/admin/report-categories` | Create a report category |
| PATCH | `/admin/report-categories/{public_id}` | Rename, reorder, or hide a category |
| GET | `/admin/reports` | Reports. Optional `status` |
| GET | `/admin/reports/{public_id}` | One report |
| PATCH | `/admin/reports/{public_id}` | Investigate, resolve, or reject |

Not in this version: ban or unban a user, an admin driver list, and editing app settings.

Accounts are created by OTP. The panel does not create or delete users.

## Users

The list is how the panel finds a `public_id` before granting a role. Search by phone. Do not ask the operator to paste a uuid they do not have.

### List

`GET /api/v1/admin/users`

Newest account first.

| Query | Required | Values |
|---|---|---|
| `role` | no | `customer`, `cook`, `driver`, `support`, `admin` |
| `phone` | no | Any accepted phone form. Stored as `+963…`. Invalid phone is `422` `phone_invalid` |
| `q` | no | Partial name or phone |
| `is_active` | no | `true` or `false`. `false` is a banned account. Ban itself is not in this version |

### Show

`GET /api/v1/admin/users/{public_id}`

Unknown id is `404` `user_not_found`, `المستخدم غير موجود.`

### User object

```json
{
  "public_id": "6f1c0e3a-1b2c-4d5e-8f90-a1b2c3d4e5f6",
  "phone": "+963944000001",
  "name": "نور",
  "locale": "ar",
  "is_active": true,
  "roles": ["customer", "cook"],
  "phone_verified_at": "2026-11-29T10:00:00.000000Z",
  "created_at": "2026-11-29T10:00:00.000000Z",
  "kitchen": {
    "public_id": "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
    "name_ar": "مطبخ نور",
    "status": "approved"
  }
}
```

`kitchen` is null when this account has never submitted a kitchen. Grant and revoke return this same object.

## Roles

Grant and revoke `cook`, `driver`, `support`, and `admin`. `customer` is not granted or revoked here. The database adds it when the account is created.

A repeated grant, or a revoke of a role the user does not have, is still `200` and does not write a second audit row.

Granting `cook` or `driver` does not create a kitchen or a driver profile. Approving a kitchen application is what adds `cook` for a cook who applied.

### Grant

`POST /api/v1/admin/users/{public_id}/roles`

| Field | Required | Type | Rules |
|---|---|---|---|
| `role` | yes | string | `cook`, `driver`, `support`, or `admin` |

```json
{
  "role": "driver"
}
```

`200` is the user object.

### Revoke

`DELETE /api/v1/admin/users/{public_id}/roles/{role}`

No body. `{role}` is the same set of names as the grant body.

The only active admin cannot remove their own `admin` role: `409` `last_admin`, `لا يمكن إزالة آخر مشرف.`

A banned target is `403` `account_disabled`, `هذا الحساب موقوف.`

Revoking `customer` is `422` `role_invalid`, `لا يمكن منح هذا الدور.`

## Kitchens

`GET /api/v1/admin/kitchens` without `status` returns every kitchen, newest first. The review queue is `?status=pending`.

### List

| Query | Required | Values |
|---|---|---|
| `status` | no | `pending`, `under_review`, `approved`, `suspended`, `rejected` |
| `city_id` | no | City `public_id`. Unknown city is `404` `city_unavailable` |
| `q` | no | Partial kitchen name |

### Show

`GET /api/v1/admin/kitchens/{public_id}`

Unknown id is `404` `kitchen_not_found`, `المطبخ غير موجود.`

### Kitchen orders

`GET /api/v1/admin/kitchens/{public_id}/orders`

Same filters as the global order list, except `kitchen_id` is taken from the path. Use this on the kitchen detail page.

### Kitchen object

```json
{
  "public_id": "6f1c0e3a-1b2c-4d5e-8f90-a1b2c3d4e5f6",
  "name_ar": "مطبخ نور",
  "bio_ar": null,
  "status": "approved",
  "is_open_now": false,
  "accepts_preorders": true,
  "delivery_mode": "kitchen",
  "menu_photo_uploads": true,
  "cover_url": null,
  "portrait_url": null,
  "latitude": "33.5138000",
  "longitude": "36.2765000",
  "rating_avg": "0.00",
  "rating_count": 0,
  "city": {
    "public_id": "a6b5c4d3-e2f1-4098-8765-43210fedcba9",
    "name_ar": "دمشق",
    "name_en": "Damascus"
  },
  "cuisines": [],
  "review": {
    "result": "passed",
    "notes": null
  },
  "owner": {
    "public_id": "11111111-2222-4333-8444-555555555555",
    "phone": "+963944000001",
    "name": "نور"
  },
  "wallet": {
    "balance": "0.00",
    "currency": "SYP"
  },
  "orders_count": 12
}
```

`review` is null until the first approve or reject. `result` is `passed` or `failed`.

### Approve

`POST /api/v1/admin/kitchens/{public_id}/approve`

No body. The kitchen must be `pending`. Sets `status` to `approved`, adds `cook` to the owner, and writes `review.result` `passed`. A signup bonus is credited only when `default_signup_bonus` is above zero. The current value is zero.

Calling it again on an approved kitchen is `200` and does not grant the role twice.

A banned owner is `403` `account_disabled`, and the kitchen stays `pending`.

Approving a rejected or suspended kitchen is `409` `kitchen_not_pending`, `لا يمكن مراجعة المطبخ في هذه الحالة.`

### Reject

`POST /api/v1/admin/kitchens/{public_id}/reject`

| Field | Required | Type | Rules |
|---|---|---|---|
| `notes` | no | string or null | Up to 2000 characters. Shown to the cook as `review.notes` |

The kitchen must be `pending`. Sets `status` to `rejected` and does not add `cook`. Calling it again is `200` and keeps the first note.

The cook edits a rejected kitchen, which returns it to `pending`. Then it can be approved.

### Suspend

`POST /api/v1/admin/kitchens/{public_id}/suspend`

No body. Only an `approved` kitchen. Sets `status` to `suspended` and `is_open_now` to `false`.

After suspend:

- The kitchen disappears from the customer catalog
- A new order is `404` `kitchen_not_found`
- The cook cannot edit the menu, open the kitchen, or read the wallet (`409` `kitchen_not_approved`)
- Orders already placed stay. The cook can still list them, reject a `placed` order, and advance an accepted order. A driver can still finish a platform delivery
- Accepting a new `placed` order is refused while the kitchen is suspended

Calling suspend again on a suspended kitchen is `200`.

A pending or rejected kitchen is `409` `kitchen_not_approved`, `لا يمكن إيقاف المطبخ في هذه الحالة.`

### Unsuspend

`POST /api/v1/admin/kitchens/{public_id}/unsuspend`

No body. Only a `suspended` kitchen. Sets `status` back to `approved`. The kitchen stays closed until the cook opens it.

Calling unsuspend on an already approved kitchen is `200`.

Any other status is `409` `kitchen_not_suspended`, `المطبخ ليس موقوفاً.`

## Orders

This is how the panel sees live work, a stuck delivery, and a kitchen's history.

### List

`GET /api/v1/admin/orders`

Newest first.

| Query | Required | Values |
|---|---|---|
| `status` | no | `placed`, `accepted`, `rejected`, `preparing`, `ready_for_pickup`, `picked_up`, `delivered`, `cancelled`, `failed` |
| `order_type` | no | `ready_now` or `scheduled` |
| `delivery_status` | no | `unassigned`, `assigned`, `at_kitchen`, `picked_up`, `delivered`, `failed` |
| `delivery_mode` | no | `kitchen` or `platform`. Null until the cook accepts |
| `kitchen_id` | no | Kitchen `public_id` |
| `customer_id` | no | Customer `public_id` |
| `from` | no | Inclusive start. A date `2026-12-30` means that day's start. An ISO time is used as sent |
| `to` | no | Inclusive end. A date means that day's end |
| `q` | no | Partial `order_number`, such as `MB-1042` |

A stuck platform delivery is typically `status=ready_for_pickup` or `picked_up` with `delivery_mode=platform`. `delivery.status` `unassigned` after ready means no driver has claimed it.

### Show

`GET /api/v1/admin/orders/{public_id}`

Unknown id is `404` `order_not_found`, `الطلب غير موجود.`

### Order object

The list and the show use the same object. Show also includes `review` and `report`.

```json
{
  "public_id": "6f1c0e3a-1b2c-4d5e-8f90-a1b2c3d4e5f6",
  "client_request_id": "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee",
  "order_number": "MB-1042",
  "status": "ready_for_pickup",
  "order_type": "ready_now",
  "scheduled_for": null,
  "delivery_mode": "platform",
  "payment_method": "cod",
  "subtotal": "8000.00",
  "discount": "0.00",
  "kitchen_payable": "8000.00",
  "delivery_fee": "1500.00",
  "total": "9500.00",
  "commission_amount": "1440.00",
  "customer_notes": null,
  "estimated_ready_at": "2026-12-30T11:00:00.000000Z",
  "placed_at": "2026-12-30T10:00:00.000000Z",
  "delivered_at": null,
  "cancelled_at": null,
  "delivery": {
    "status": "unassigned",
    "assigned_at": null,
    "picked_up_at": null,
    "delivered_at": null,
    "driver": null
  },
  "address": {},
  "kitchen": {
    "public_id": "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
    "name_ar": "مطبخ نور"
  },
  "items": [],
  "customer": {
    "public_id": "11111111-2222-4333-8444-555555555555",
    "name": "نور",
    "phone": "+963944000001"
  }
}
```

When a driver has claimed the order, `delivery.driver` is `{ "public_id", "name", "phone" }`.

The admin panel does not accept, reject, or advance orders. Those stay on the cook and driver apps.

## Dish categories

Shared list. A cook may point a dish at one category. Public read: `GET /api/v1/dish-categories`. There is no delete. There is no admin list route; use the public read.

### Create

`POST /api/v1/admin/dish-categories`

| Field | Required | Type | Rules |
|---|---|---|---|
| `name_ar` | yes | string | 1–200 characters |
| `sort_order` | no | integer | 0 or more. Defaults to 0 |

`201`:

```json
{
  "public_id": "b7c1c2d0-4e5f-6789-abcd-ef0123456789",
  "name_ar": "مشاوي",
  "sort_order": 1
}
```

### Update

`PATCH /api/v1/admin/dish-categories/{public_id}`

Send `name_ar`, `sort_order`, or both. Unknown id is `404` `category_unavailable`.

## Cuisines

Shared list. A cook chooses which ones belong to the kitchen. Public read: `GET /api/v1/cuisines`. There is no delete. There is no admin list route; use the public read.

### Create

`POST /api/v1/admin/cuisines`

| Field | Required | Type | Rules |
|---|---|---|---|
| `name_ar` | yes | string | 1–200 characters |
| `name_en` | no | string or null | Up to 200 characters |

`201`:

```json
{
  "public_id": "a6b5c4d3-e2f1-4098-8765-43210fedcba9",
  "name_ar": "بيتي",
  "name_en": "Home-style"
}
```

### Update

`PATCH /api/v1/admin/cuisines/{public_id}`

Send `name_ar`, `name_en`, or both. Unknown id is `404` `cuisine_unavailable`.

## Cities

Public read `GET /api/v1/cities` returns active cities only. The admin list returns every city. There is no delete.

### List

`GET /api/v1/admin/cities`

Each item is a city object with `is_active`.

### Create

`POST /api/v1/admin/cities`

| Field | Required | Type | Rules |
|---|---|---|---|
| `name_ar` | yes | string | 1–100 characters |
| `name_en` | no | string or null | Up to 100 characters |
| `is_active` | no | boolean | Defaults to `true` |

`201`:

```json
{
  "public_id": "a6b5c4d3-e2f1-4098-8765-43210fedcba9",
  "name_ar": "دمشق",
  "name_en": "Damascus",
  "is_active": true
}
```

A second city with the same Arabic name is `409` `city_exists`, `المدينة موجودة.`

### Update

`PATCH /api/v1/admin/cities/{public_id}`

Send `name_ar`, `name_en`, `is_active`, or any combination. `is_active: false` removes the city from the public list. Kitchens and addresses already saved keep their city. Unknown id is `404` `city_unavailable`, `المدينة غير متاحة.`

## Delivery fee bands

One price list per city. Each band is a flat fee for a distance range. The range includes `min_km` and stops before `max_km`. Placement reads the active bands. Max priced distance is 8 km.

### List

`GET /api/v1/admin/cities/{public_id}/fee-tiers`

Active and inactive bands, lowest `min_km` first.

### Create

`POST /api/v1/admin/cities/{public_id}/fee-tiers`

| Field | Required | Type | Rules |
|---|---|---|---|
| `min_km` | yes | number | 0 through 8, and less than `max_km` |
| `max_km` | yes | number | Greater than `min_km`, up to 8 |
| `fee` | yes | integer | 0 or more, whole Syrian pounds |
| `is_active` | no | boolean | Defaults to `true` |

`201`:

```json
{
  "public_id": "b7c1c2d0-4e5f-6789-abcd-ef0123456789",
  "min_km": "0.00",
  "max_km": "1.00",
  "fee": "1500.00",
  "is_active": true
}
```

Unknown city is `404` `city_unavailable`. Overlapping active bands are `422` `fee_tier_overlap`, `لا تتداخل نطاقات التوصيل.` A bad range is `422` `fee_tier_range`, `النطاق غير صالح.`

### Update

`PATCH /api/v1/admin/fee-tiers/{public_id}`

Send `min_km`, `max_km`, `fee`, `is_active`, or any combination. `is_active: false` pulls the band out of pricing. Unknown id is `404` `fee_tier_unavailable`, `نطاق التوصيل غير موجود.`

## Payment methods

The cook pays one of these accounts outside the app, then sends the transaction number. The admin types the statement amount.

`GET /api/v1/admin/payment-methods` returns every method, including inactive ones, with `is_active`.

`POST /api/v1/admin/payment-methods`

| Field | Required | Type | Rules |
|---|---|---|---|
| `code` | yes | string | 1–40 characters. Lowercase letters, digits, and `_`. Does not change later |
| `name_ar` | yes | string | 1–200 characters |
| `recipient_name` | yes | string | 1–200 characters |
| `account_code` | yes | string | 1–100 characters |
| `instructions_ar` | yes | string | 1–500 characters |
| `logo_url` | no | string or null | Durable HTTPS URL, up to 2000 characters |
| `qr_url` | no | string or null | Durable HTTPS URL, up to 2000 characters |
| `is_active` | no | boolean | Defaults to `true` |
| `sort_order` | no | integer | 0 or more. Defaults to 0 |

`201` includes `is_active`. A repeated `code` is `409` `payment_method_exists`, `طريقة الدفع موجودة.`

Do not upload `logo_url` or `qr_url` through the kitchen photo route. Those files disappear on the preview server.

`PATCH /api/v1/admin/payment-methods/{public_id}`

Send only the fields that change. `code` is not accepted. `is_active: false` hides the method from new cook requests. Unknown id is `404` `payment_method_unavailable`.

Admin method object:

```json
{
  "public_id": "b7c1c2d0-4e5f-6789-abcd-ef0123456789",
  "code": "sham_cash",
  "name_ar": "شام كاش",
  "recipient_name": "من البيت",
  "account_code": "0999000000",
  "instructions_ar": "حوّل المبلغ ثم أرسل رقم العملية.",
  "logo_url": null,
  "qr_url": null,
  "is_active": true,
  "sort_order": 0
}
```

## Top-ups

The cook request and the direct credit are different routes. Do not confirm a request and also call the direct credit for the same transfer.

### Request queue

`GET /api/v1/admin/topups`

Optional `status`: `pending`, `confirmed`, or `rejected`. Omitted means `pending`. Each item:

```json
{
  "public_id": "201f192c-bcd6-4008-b6e6-0d23fd755418",
  "amount": null,
  "method": "sham_cash",
  "method_name_ar": "شام كاش",
  "reference": "TR-10482",
  "status": "pending",
  "rejection_reason": null,
  "balance": "0.00",
  "created_at": "2026-12-21T10:00:00.000000Z",
  "confirmed_at": null,
  "kitchen": {
    "public_id": "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
    "name_ar": "مطبخ نور"
  }
}
```

`amount` stays null until confirmation. Compare `reference` with the real transfer, then type the amount from that statement.

### Confirm

`POST /api/v1/admin/topups/{public_id}/confirm`

```json
{ "amount": 49000 }
```

`amount` is a whole number of pounds, 1 or more. `200` is the top-up with `status` `confirmed` and `balance` after the credit. A second confirm returns the same credit. Confirming a rejected request is `409` `topup_not_pending`.

### Reject

`POST /api/v1/admin/topups/{public_id}/reject`

```json
{ "reason": "رقم العملية غير موجود." }
```

`reason` is required, 1–500 characters. The wallet does not change. A second reject keeps the first reason.

### Direct credit

`POST /api/v1/admin/kitchens/{public_id}/topups`

| Field | Required | Type | Rules |
|---|---|---|---|
| `amount` | yes | integer | 1 or more |
| `method` | yes | string | 1–40 characters, such as `cash` or `transfer` |
| `reference` | no | string or null | Up to 100 characters. The same method and reference cannot be confirmed twice |

`201` is a confirmed top-up. `balance` is the wallet after this credit. Unknown kitchen is `404` `kitchen_not_found`. A repeated method and reference is `409` `topup_reference_taken`, `مرجع التعبئة مستخدم.`

The wallet is a commission float, not a bank account. There is no withdrawal.

## Report categories

There is no delete. `is_active: false` hides a category from the customer picker.

`GET /api/v1/admin/report-categories` — every category, including inactive. Each item adds `is_active`.

`POST /api/v1/admin/report-categories`

| Field | Required | Type | Rules |
|---|---|---|---|
| `name_ar` | yes | string | 1–200 characters. Unique |
| `sort_order` | no | integer | 0 or more. Defaults to 0 |
| `is_active` | no | boolean | Defaults to `true` |

A repeated Arabic name is `409` `report_category_exists`, `تصنيف البلاغ موجود.`

`PATCH /api/v1/admin/report-categories/{public_id}`

Send `name_ar`, `sort_order`, `is_active`, or any combination. Unknown id is `404` `report_category_unavailable`.

## Reports

A report is a support ticket on an order. Resolving it does not move the wallet. `refund_amount` is an operations note.

`GET /api/v1/admin/reports`

Optional `status`: `open`, `investigating`, `resolved`, or `rejected`. Without it, every report, newest first. Each item adds `customer`.

`GET /api/v1/admin/reports/{public_id}`

`PATCH /api/v1/admin/reports/{public_id}`

| Field | Required | Type | Rules |
|---|---|---|---|
| `status` | yes | string | `investigating`, `resolved`, or `rejected` |
| `resolution` | no | string or null | Up to 2000 characters |
| `refund_amount` | no | integer | Whole pounds, 0 or more. Does not move the wallet |

From `open`, admin may set `investigating`, `resolved`, or `rejected`. From `investigating`, only `resolved` or `rejected`. A closed report is `409` `report_closed`, `هذا البلاغ مغلق.` Repeating the current status is `200`.

Report object:

```json
{
  "public_id": "6f1c0e3a-1b2c-4d5e-8f90-a1b2c3d4e5f6",
  "order_id": "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
  "order_number": "MB-1042",
  "category_id": "b7c1c2d0-4e5f-6789-abcd-ef0123456789",
  "category": "الطلب لم يصل",
  "description": "السائق لم يصل.",
  "status": "open",
  "resolution": null,
  "refund_amount": null,
  "created_at": "2026-12-30T10:00:00.000000Z",
  "resolved_at": null,
  "customer": {
    "public_id": "11111111-2222-4333-8444-555555555555",
    "name": "نور",
    "phone": "+963944000001"
  }
}
```

## Inbox

The admin account has the same inbox as any user: `GET /api/v1/me/notifications`. Admin events:

| `type` | `data` |
|---|---|
| `kitchen.submitted` | `kitchen_id` |
| `report.opened` | `report_id`, `order_id` |
| `topup.requested` | `topup_id`, `kitchen_id` |

Save the browser or device token with `POST /api/v1/me/devices` if the panel wants push. Details are in [notifications.md](notifications.md).

## Errors

Domain errors are `{ "message", "code" }`. Missing fields stay Laravel's `422` validation body, with no `code`.

| HTTP | `code` | When |
|---|---|---|
| 401 | `unauthenticated` | Missing or dead token |
| 403 | `role_forbidden` | The caller is not an admin |
| 403 | `account_disabled` | Login, grant, revoke, or approve targeted a banned account |
| 404 | `user_not_found` | Unknown user `public_id` |
| 404 | `kitchen_not_found` | Unknown kitchen `public_id` |
| 404 | `order_not_found` | Unknown order `public_id` |
| 404 | `city_unavailable` | Unknown city |
| 404 | `fee_tier_unavailable` | Unknown fee band |
| 404 | `category_unavailable` | Unknown dish category |
| 404 | `cuisine_unavailable` | Unknown cuisine |
| 404 | `payment_method_unavailable` | Unknown payment method |
| 404 | `topup_not_found` | Unknown top-up |
| 404 | `report_not_found` | Unknown report |
| 404 | `report_category_unavailable` | Unknown report category |
| 409 | `last_admin` | This revoke would leave no active admin |
| 409 | `kitchen_not_pending` | Approve and reject only apply to a pending kitchen |
| 409 | `kitchen_not_approved` | Suspend only applies to an approved kitchen |
| 409 | `kitchen_not_suspended` | Unsuspend only applies to a suspended kitchen |
| 409 | `city_exists` | Arabic city name already used |
| 409 | `payment_method_exists` | Payment method `code` already used |
| 409 | `topup_reference_taken` | Method and reference already used |
| 409 | `topup_not_pending` | Confirm or reject is not allowed in this status |
| 409 | `report_category_exists` | Report category Arabic name already used |
| 409 | `report_closed` | Report is already resolved or rejected |
| 409 | `report_status_invalid` | Report status move is not allowed |
| 422 | `login_invalid` | Admin username or password is wrong |
| 429 | `login_rate_limited` | Too many failed admin logins |
| 422 | `phone_invalid` | User phone filter cannot be normalized |
| 422 | `role_invalid` | Path role is unknown or `customer` |
| 422 | `fee_tier_overlap` | Active bands overlap |
| 422 | `fee_tier_range` | Band end is not past its start |
