# API Reference

Base URL: `/api/v1`. All JSON. Auth via `Authorization: Bearer <accessToken>`
(access token returned in the login/refresh response body).

## Auth & Account

| Method | Endpoint                    | Auth        | Description                                     |
|--------|-----------------------------|-------------|-------------------------------------------------|
| POST   | `/auth/register`            | public      | Register (name, email, studentId, batch, session, phone, password) |
| POST   | `/auth/verify-email`        | public      | Verify email with `{ token }`                    |
| POST   | `/auth/login`               | public      | Login `{ email, password }` → access token + cookie |
| POST   | `/auth/refresh`             | cookie      | Rotate refresh token → new access token         |
| POST   | `/auth/logout`              | cookie      | Revoke refresh token                            |
| POST   | `/auth/forgot-password`     | public      | `{ email }` (always 200, anti-enumeration)      |
| POST   | `/auth/reset-password`      | public      | `{ token, password }`                           |
| POST   | `/auth/change-password`     | member      | `{ currentPassword, newPassword }`              |
| GET    | `/auth/me`                  | member      | Current user profile                            |

## Users

| Method | Endpoint             | Auth          | Description                          |
|--------|----------------------|---------------|--------------------------------------|
| GET    | `/users/me`          | member        | Own profile                          |
| PATCH  | `/users/me`          | member        | Update profile/privacy               |
| GET    | `/users/roles`       | member        | List roles                           |
| GET    | `/users`             | secretary+    | List users (search/pagination)       |
| PATCH  | `/users/:id/approve` | secretary+    | Approve pending account              |
| PATCH  | `/users/:id/reject`  | secretary+    | Reject pending account               |
| PATCH  | `/users/:id/role`    | president+    | Change role                          |
| GET    | `/users/:id`         | member        | Public profile (privacy-aware)       |

## Admin

| Method | Endpoint                | Auth        | Description                  |
|--------|-------------------------|-------------|------------------------------|
| GET    | `/admin/stats`          | president+  | Dashboard summary cards      |
| GET    | `/admin/activity-logs`  | president+  | Activity log (paginated)     |
| GET    | `/admin/settings`       | president+  | Site settings + point rules  |
| PATCH  | `/admin/settings`       | president+  | Update settings              |

## Wings

| Method | Endpoint                     | Auth            | Description                          |
|--------|------------------------------|-----------------|--------------------------------------|
| GET    | `/wings`                     | public          | List wings (with member counts)      |
| GET    | `/wings/my`                  | member          | Current user's wings                 |
| GET    | `/wings/:slug`               | public          | Wing detail + leadership             |
| GET    | `/wings/:slug/overview`      | public          | Pinned notices + upcoming events     |
| GET    | `/wings/:slug/members`       | public          | Approved members (paginated)         |
| POST   | `/wings/:slug/join`          | member          | Submit/re-submit join request        |
| POST   | `/wings`                     | secretary+      | Create wing                          |
| PATCH  | `/wings/:slug`               | wing manager    | Update wing                          |
| GET    | `/wings/:slug/requests`      | wing manager    | Pending join requests                |
| PATCH  | `/wings/:slug/join`          | wing manager    | Approve/reject `{ userId, decision }`|

## Events

| Method | Endpoint                       | Auth         | Description                          |
|--------|--------------------------------|--------------|--------------------------------------|
| GET    | `/events`                      | public       | List (filter: wing, type, status, upcoming) |
| GET    | `/events/:slug`                | public       | Detail + registration counts         |
| POST   | `/events/:slug/register`       | member       | Register (capacity → waitlist)       |
| POST   | `/events/:slug/cancel`         | member       | Cancel + auto-promote waitlist       |
| POST   | `/events`                      | wing_lead+   | Create event                         |
| PATCH  | `/events/:slug`                | wing_lead+   | Update event                         |
| DELETE | `/events/:slug`                | wing_lead+   | Soft-delete event                    |
| GET    | `/events/:slug/registrations`  | wing_lead+   | List registrations (paginated)       |
| GET    | `/events/:slug/registrations/export` | wing_lead+ | Export registrations CSV             |

## Notices / Gallery / Committee

| Method | Endpoint                | Auth        | Description                          |
|--------|-------------------------|-------------|--------------------------------------|
| GET    | `/notices`              | public      | List (filter: audience, wing)        |
| POST   | `/notices`              | wing_lead+  | Create notice                        |
| PATCH  | `/notices/:id`          | wing_lead+  | Update notice                        |
| DELETE | `/notices/:id`          | wing_lead+  | Soft-delete notice                   |
| GET    | `/gallery`              | public      | List albums                          |
| GET    | `/gallery/:id`          | public      | Album + photos                       |
| POST   | `/gallery`              | secretary+  | Create album                         |
| POST   | `/gallery/:id/photos`   | secretary+  | Add photos                           |
| GET    | `/committee`            | public      | List (filter: year, type)            |
| GET    | `/committee/years`      | public      | Distinct years                       |
| POST   | `/committee`            | secretary+  | Create member                        |
| PATCH  | `/committee/:id`        | secretary+  | Update member                        |
| DELETE | `/committee/:id`        | secretary+  | Delete member                        |

## System

| Method | Endpoint   | Auth   | Description       |
|--------|------------|--------|-------------------|
| GET    | `/health`  | public | Liveness probe    |

### Role hierarchy (rank)

`guest(0) < member(1) < moderator(2) < wing_lead(3) < secretary(4) < president(5) < superadmin(6)`

`requireRole(x)` accepts any role of rank ≥ x. `wing_lead` is wing-scoped.

### Error codes

`VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`,
`RATE_LIMITED`, `DUPLICATE_KEY`, `INVALID_ID`, `INVALID_TOKEN`,
`PAYLOAD_TOO_LARGE`, `INTERNAL_ERROR`.

## Problems

| Method | Endpoint                | Auth         | Description                          |
|--------|-------------------------|--------------|--------------------------------------|
| GET    | `/problems`             | optional     | List (filter: q, difficulty, platform, tags, wing, status) |
| GET    | `/problems/daily`       | public       | Problem of the day                   |
| GET    | `/problems/:id`         | optional     | Detail + solved/bookmarked state     |
| POST   | `/problems`             | secretary+   | Create problem                       |
| PATCH  | `/problems/:id`         | secretary+   | Update problem                       |
| DELETE | `/problems/:id`         | secretary+   | Soft-delete problem                  |
| POST   | `/problems/:id/solve`   | member       | Mark solved (+points)                |
| DELETE | `/problems/:id/solve`   | member       | Unmark solved (−points)              |
| POST   | `/problems/:id/bookmark`| member       | Toggle bookmark                      |
| GET    | `/problems/bookmarks`   | member       | My bookmarks                         |
| GET    | `/problems/progress`    | member       | Progress dashboard                   |
| GET    | `/problems/:id/comments`| public       | Discussion (nested)                  |
| POST   | `/problems/:id/comments`| member       | Add comment                          |

## Contests & Leaderboard

| Method | Endpoint                     | Auth       | Description                          |
|--------|------------------------------|------------|--------------------------------------|
| GET    | `/contests`                  | public     | List (filter: wing, status)          |
| GET    | `/contests/:slug`            | optional   | Detail + standings + registration    |
| POST   | `/contests`                  | secretary+ | Create contest                       |
| POST   | `/contests/:slug/register`   | member     | Register                             |
| POST   | `/contests/:slug/results`    | secretary+ | Upload results (rank → points)       |
| GET    | `/contests/:slug/standings`  | public     | Standings                            |
| GET    | `/leaderboard`               | public     | scope=overall·wing·monthly           |

## Attendance & Certificates

| Method | Endpoint                       | Auth       | Description                          |
|--------|--------------------------------|------------|--------------------------------------|
| GET    | `/attendance/token/:eventId`   | wing_lead+ | Rotating QR token (30s)              |
| POST   | `/attendance/scan`             | member     | Scan `{ eventId, token }`            |
| POST   | `/attendance/:eventId/mark`    | wing_lead+ | Manual attendance                    |
| GET    | `/attendance/event/:eventId`   | wing_lead+ | Attendance list (paginated)          |
| GET    | `/attendance/my`               | member     | My attendance                        |
| POST   | `/certificates`                | secretary+ | Issue certificate                    |
| POST   | `/certificates/bulk/:eventId`  | secretary+ | Bulk-issue for attendees             |
| GET    | `/certificates/verify/:certId` | public     | Verify (public page)                 |
| GET    | `/certificates/:certId/pdf`    | public     | Download PDF (on demand)             |
| GET    | `/certificates/my`             | member     | My certificates                      |
| POST   | `/certificates/:certId/revoke` | secretary+ | Revoke                               |

## Resources · Blogs · Projects · Alumni · Recruitment · Notifications · Search

| Method | Endpoint                        | Auth        | Description                    |
|--------|---------------------------------|-------------|--------------------------------|
| GET    | `/resources`                    | public      | List (filter: wing, type, level) |
| GET    | `/resources/roadmaps`           | public      | List roadmaps                  |
| POST   | `/resources`                    | wing_lead+  | Create resource                |
| GET    | `/blogs`                        | public      | Published posts                |
| GET    | `/blogs/:slug`                  | public      | Post detail                    |
| POST   | `/blogs`                        | member      | Submit (pending)               |
| PATCH  | `/blogs/:slug/status`           | moderator+  | Approve/reject                 |
| POST   | `/blogs/:slug/like`             | member      | Toggle like                    |
| GET    | `/projects`                     | public      | Approved projects              |
| POST   | `/projects`                     | member      | Submit (pending)               |
| PATCH  | `/projects/:slug/status`        | moderator+  | Approve/reject/feature         |
| GET    | `/alumni`                       | public      | List (filter: batch)           |
| GET    | `/recruitment`                  | public      | Open drives                    |
| POST   | `/recruitment/:driveId/apply`   | member      | Apply                          |
| GET    | `/notifications`                | member      | List (paginated)               |
| GET    | `/notifications/unread-count`   | member      | Unread count                   |
| PATCH  | `/notifications/read-all`       | member      | Mark all read                  |
| GET    | `/search?q=`                    | public      | Global search                  |

> All modules (auth → search) are now live. See the README for a full overview.
