# 02 — GreenCycle API Endpoints, Frontend Routes & Role Dashboards

**Source of truth:** `Assignment-10_CAT_0014` PDF.  
**Important:** The PDF defines features and business rules, not a fixed URL naming convention for every REST endpoint. The endpoints below are a proposed API contract that covers the required features. Keep frontend routes and API paths distinct.

## 1. Base conventions

- Frontend origin (local): `http://localhost:3000`.
- Backend API base (local): `http://localhost:5000/api`.
- Production URLs must be configured through environment variables.
- Protected Express requests send `Authorization: Bearer <JWT>`.
- Use JSON for normal requests; use multipart/form-data for uploads if uploading through backend.
- All IDs below are placeholders, e.g. `:requestId`.
- Use consistent response envelope, e.g. `{ "success": true, "data": ..., "message": "..." }`.
- Use consistent error response, e.g. `{ "success": false, "message": "...", "errors": [...] }`.
- List endpoints should support `page`, `limit`, `search`, `sortBy`, `sortOrder`, and relevant filters where applicable.
- Backend verifies JWT, role and resource ownership. UI route guards are not security boundaries.
- Better Auth owns authentication endpoints/session/JWT issuance. Do not duplicate Better Auth login/register with custom Express auth routes unless the implementation explicitly requires a backend callback.

## 2. Frontend route map — public and authentication

| Frontend route | Access | Page |
|---|---|---|
| `/` | Public | Homepage |
| `/about` | Public | About Us |
| `/services` | Public | Services |
| `/waste-categories` | Public | Active waste categories |
| `/login` | Guest | Login |
| `/register` | Guest | Customer registration |
| `/forgot-password` | Guest | Password recovery, if enabled in Better Auth configuration |
| `/unauthorized` | Public/system | Unauthenticated access message |
| `/access-denied` | Authenticated/system | Wrong-role access message |
| `/404` / framework not-found | Public/system | Not found |
| framework error route | Public/system | 500/unexpected error |

If the project already uses `/sign-in` rather than `/login`, use one canonical route consistently and update all links. Do not keep duplicate login pages.

## 3. Customer frontend routes

| Route | Page | Main UI |
|---|---|---|
| `/dashboard` | Customer overview | Summary cards, recent requests, status chart/overview |
| `/dashboard/request-pickup` | Create request | Five-step request wizard |
| `/dashboard/requests` | My requests | Search, status filter, sort, paginated table/cards |
| `/dashboard/requests/[id]` | Request details | Details, timeline, payment state, recycling summary, eligible cancel action |
| `/dashboard/payments` | Payment history | Transaction table, status, details, retry when allowed |
| `/dashboard/profile` | My profile | View/edit profile, profile image |
| `/dashboard/notifications` | Notifications | User-specific notification list |
| `/dashboard/assistant` | AI recycling assistant | Chat history/messages, input, loading/error state |

## 4. Operator frontend routes

| Route | Page | Main UI |
|---|---|---|
| `/operator/dashboard` | Operator overview | Assigned-work summary cards and charts |
| `/operator/requests` | Assigned requests | Search/filter/sort/paginated assigned request list |
| `/operator/requests/[id]` | Request operations | Request information, schedule, actual weight, proof and notes, final fee |
| `/operator/recycling` | Recycling records | Assigned paid/eligible collections and processing forms |
| `/operator/profile` | Operator profile | View/edit allowed profile fields, profile image |
| `/operator/notifications` | Notifications | Operator-specific notifications |
| `/operator/assistant` | AI assistant | General recycling assistant |

Operator must not retrieve or display requests assigned to another Operator.

## 5. Admin frontend routes

| Route | Page | Main UI |
|---|---|---|
| `/admin/dashboard` | Admin overview | Platform-wide cards and charts |
| `/admin/categories` | Category list | Search, filters, pagination, create/edit/deactivate/delete |
| `/admin/categories/new` | Create category | Category form; image required |
| `/admin/categories/[id]/edit` | Edit category | Edit details, price, image and active state |
| `/admin/operators` | Operator list | Search, filters, pagination, create/manage |
| `/admin/operators/new` | Create Operator | Name, email, phone, temporary password |
| `/admin/operators/[id]` | Operator details | Profile, activation, assignments, statistics |
| `/admin/areas` | Service areas | List, search, create/edit/activate/deactivate/delete unused |
| `/admin/requests` | All requests | Search, filters, sorting, pagination |
| `/admin/requests/[id]` | Request details | Review, approve/reject, assign/reassign, timeline and payment/collection data |
| `/admin/notifications` | Notifications | Admin notification list |
| `/admin/profile` | Admin profile | Profile information |

Admin can access all admin pages. Operator and Customer cannot.

## 6. Better Auth authentication flow

### Registration
1. Guest opens `/register`.
2. Form collects Full Name, Email, Password and Phone Number.
3. Validate required fields and password rules in frontend; Better Auth/backend validates again.
4. Call Better Auth registration.
5. New account receives `Customer` role only; never accept a role from browser input.
6. On success, establish authenticated session/JWT according to configured Better Auth integration and redirect to `/dashboard`.
7. Show validation/server errors without exposing secrets.

### Login
1. Guest opens `/login`.
2. User enters email/password or chooses Google login.
3. Better Auth authenticates and establishes session/JWT.
4. Read verified role from authenticated user context.
5. Redirect Customer → `/dashboard`, Operator → `/operator/dashboard`, Admin → `/admin/dashboard`.
6. For a protected deep link, preserve intended URL only if it is allowed for the user's role; otherwise send to their own dashboard or `/access-denied`.

### Protected page request
1. Frontend checks authentication and role before rendering protected layout.
2. API client sends `Authorization: Bearer <token>`.
3. Express verifies JWT signature/issuer/audience/expiry and loads/validates user and role.
4. Express checks role and record ownership on every protected request.
5. `401` means unauthenticated/expired token; clear invalid client auth state and redirect to `/login`.
6. `403` means authenticated but forbidden; show `/access-denied`.
7. Do not trust role values sent in request body, query or local storage.

### Logout
Call Better Auth sign-out, clear client auth state, then navigate to `/login` or `/`. Protected data must no longer be accessible.

### Role route matrix

| Area | Customer | Operator | Admin |
|---|---:|---:|---:|
| Public pages | Yes | Yes | Yes |
| Customer dashboard | Own only | No | No |
| Operator dashboard | No | Own assigned work | No |
| Admin dashboard | No | No | Yes |
| Admin management | No | No | Yes |
| AI assistant | Yes | Yes | Yes, if exposed globally |
| Notifications | Own only | Own only | Own only |

## 7. Proposed REST API endpoints

### 7.1 Authentication/user context
Better Auth handles sign-in, registration, Google OAuth, session and sign-out. The following are application APIs, not replacements for Better Auth:
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/users/me` | Authenticated | Current verified user/profile/role |
| PATCH | `/api/users/me` | Authenticated | Update own editable profile |
| GET | `/api/users/:userId` | Admin | Read safe user details |
| POST | `/api/uploads/image` | Authenticated, role/resource rules | Upload image and return hosted URL |

### 7.2 Public categories and service areas
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/categories` | Public | List active categories; support search/filter/sort |
| GET | `/api/categories/:categoryId` | Public | Active category details |
| GET | `/api/areas` | Public | List active collection areas |

### 7.3 Customer collection requests
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/requests` | Customer | Create request; backend validates categories/area and saves price snapshots |
| GET | `/api/requests/my` | Customer | List own requests with pagination/filter/search |
| GET | `/api/requests/:requestId` | Owner Customer, assigned Operator, Admin | Request details with role-safe fields |
| PATCH | `/api/requests/:requestId` | Owner Customer, status `REQUESTED` only | Update editable request details |
| PATCH | `/api/requests/:requestId/cancel` | Owner Customer; `REQUESTED`, `APPROVED` or `SCHEDULED` | Cancel request |
| GET | `/api/dashboard/customer` | Customer | Customer summary cards and recent activity |

### 7.4 Payment — Stripe Checkout (Sandbox/Test Mode)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/payments/initiate` | Customer, own eligible `AWAITING_PAYMENT` request | Backend creates Stripe Checkout Session from server-side BDT `finalFee` |
| GET | `/api/payments/my` | Customer | Own payment history (paginated) |
| GET | `/api/payments/:paymentId` | Payment owner/Admin as permitted | Payment details |
| GET | `/api/payments/:paymentId/status` | Payment owner/Admin | Server-confirmed transaction/request payment status |
| POST | `/api/payments/webhook` | Stripe signature verification only | Verify raw-body Stripe event and update transaction/request idempotently |

Use Stripe Checkout only in Sandbox/Test Mode (`greencycle sandbox`); never switch to Live mode or change BDT. The frontend Pay Now action redirects to the backend-returned Stripe Checkout URL (`window.location.assign`); the success/cancel result page only polls `GET /api/payments/:paymentId/status` and must never treat the redirect URL/query as proof of payment. Backend converts BDT two-decimal `finalFee` to integer poisha (`Math.round(finalFee * 100)`) and Stripe receives lowercase `currency: "bdt"`. Do not expose `STRIPE_SECRET_KEY` or `STRIPE_WEBHOOK_SECRET` in frontend code; `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...` is public and only needed for future Stripe.js use.

Stripe Sandbox test card: `4242 4242 4242 4242`, any future expiry, any three-digit CVC, any valid test postal code. Test payments do not charge real money; deployed testing must use Test Mode backend credentials and a webhook endpoint in the same `greencycle sandbox` environment. Local Stripe CLI and deployed Dashboard webhook setup are documented in `backend/dcos/02-api-development-and-route-handling.md` section 8.

### 7.5 Operator APIs
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/operator/dashboard` | Operator | Assigned-work counts and chart data |
| GET | `/api/requests/assigned` | Operator | Only own assigned requests; search/filter/sort/page |
| GET | `/api/requests/assigned/:requestId` | Assigned Operator | Assigned request details |
| PATCH | `/api/requests/:requestId/schedule` | Assigned Operator | Save confirmed pickup date/time; status `SCHEDULED` |
| PATCH | `/api/requests/:requestId/collection` | Assigned Operator | Save actual category weights, collection date, optional proof/notes; calculate final fee; status `AWAITING_PAYMENT` |
| GET | `/api/recycling` | Operator | List assigned requests eligible for recycling (paid) |
| GET | `/api/recycling/:requestId` | Assigned Operator | Read recycling details |
| PUT | `/api/recycling/:requestId` | Assigned Operator | Save per-category recyclable/non-recyclable weights, optional centre/notes; marks submitted items `PROCESSED` |
| PATCH | `/api/recycling/:requestId/complete` | Assigned Operator | Mark complete only when all categories processed and paid |
| GET | `/api/dashboard/operator` | Operator | Alternative dashboard endpoint; choose one canonical path |

Avoid implementing both `/api/operator/dashboard` and `/api/dashboard/operator` unless there is a clear compatibility reason. Choose one canonical route in the actual backend.

### 7.6 Admin APIs
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/admin/dashboard` | Admin | Platform statistics and chart datasets |
| GET | `/api/admin/categories` | Admin | All categories, including inactive; pagination/search |
| POST | `/api/admin/categories` | Admin | Create category |
| GET | `/api/admin/categories/:categoryId` | Admin | Category details |
| PATCH | `/api/admin/categories/:categoryId` | Admin | Update category/price/image/status |
| DELETE | `/api/admin/categories/:categoryId` | Admin | Delete only unused category; otherwise deactivate |
| GET | `/api/operators` | Admin | Operator list (role `operator` only) |
| POST | `/api/operators` | Admin | Create Operator account (server assigns role `operator`) |
| GET | `/api/operators/:operatorId` | Admin | Operator safe profile |
| PATCH | `/api/operators/:operatorId` | Admin | Update permitted profile fields |
| PATCH | `/api/operators/:operatorId/status` | Admin | Activate/deactivate via `{ isBlocked }` |
| GET | `/api/admin/areas` | Admin | All service areas |
| POST | `/api/admin/areas` | Admin | Create area |
| GET | `/api/admin/areas/:areaId` | Admin | Area details |
| PATCH | `/api/admin/areas/:areaId` | Admin | Update/activate/deactivate |
| DELETE | `/api/admin/areas/:areaId` | Admin | Delete unused area |
| GET | `/api/requests` | Admin | All requests with advanced search/filter/sort/page |
| GET | `/api/requests/:requestId` | Admin | Request details |
| PATCH | `/api/requests/:requestId/status` | Admin | Approve or reject a pending request |
| PATCH | `/api/requests/:requestId/assign` | Admin | Assign/reassign an active Operator before collection starts |

### 7.7 Notifications
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/notifications` | Authenticated | Current user's notifications, pagination |
| PATCH | `/api/notifications/:notificationId/read` | Owner | Mark one notification read |
| PATCH | `/api/notifications/read-all` | Authenticated | Mark own notifications read |
| DELETE | `/api/notifications/:notificationId` | Owner | Delete own notification if supported |

Notifications must be stored in MongoDB and associated with the correct user. Poll/fetch normally; WebSocket is not required.

### 7.8 AI assistant
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/ai/chat` | Authenticated or public according to chosen product policy | Send message and receive recycling assistant response |

Keep provider API key on backend. AI must not invent user collection records, payment information or platform statistics.

## 8. Endpoint business validation

- Customer request creation: active category IDs only; active service area only; positive estimated weights; valid pickup data; price snapshots from server.
- Approve: Admin only; assign an active Operator; only valid pre-collection state.
- Reject: Admin only; require rejection reason; valid pre-collection state.
- Schedule: assigned Operator only; valid date/time; update request state to `SCHEDULED`.
- Collection: assigned Operator only; actual weights valid and positive; save proof/notes if supplied; status `COLLECTED`.
- Final fee: backend calculation only: sum(actual weight × saved unit price).
- Payment: gateway verification and idempotency; no duplicate successful payment.
- Recycling: assigned Operator only; after successful payment; recyclable + non-recyclable equals actual weight for each category; processing status only `PENDING` or `PROCESSED`.
- Complete: only after every category is processed.
- All list endpoints: server-side filtering, sorting, pagination for relevant Admin/Operator pages.
- All private resource reads/writes: verify ownership/assignment, not just role.

## 9. Suggested frontend API client organisation

```text
src/
  lib/
    api/
      client.ts
      users.api.ts
      categories.api.ts
      areas.api.ts
      requests.api.ts
      payments.api.ts
      operator.api.ts
      admin.api.ts
      notifications.api.ts
      ai.api.ts
  hooks/
  types/
```

Use one configured API client to attach the bearer token and normalize errors. Do not put secrets in `NEXT_PUBLIC_*` variables. The browser may know the public backend base URL, but not gateway/AI secrets.
