# Veyra REST API contract

This is the API the Veyra frontend expects. Build your backend (Node.js + Express + MongoDB recommended) to match it, then set `VITE_API_URL` in `.env`:

```
VITE_API_URL=http://localhost:5000/api
```

When `VITE_API_URL` is empty, the frontend uses its built-in browser storage instead, so it works with or without a server.

## Conventions

- All bodies are JSON (`Content-Type: application/json`), except uploads (multipart).
- **Auth:** send `Authorization: Bearer <token>`. Tokens come from `/auth/login` and `/auth/register`. JWT is recommended.
- **Errors:** return a non-2xx status with `{ "message": "Human-readable text", "field": "email" }`. `field` is optional; when present, the form highlights that input.
  - `400` validation · `401` not signed in / bad token · `403` not allowed · `404` not found · `409` conflict (e.g. email taken)
  - A `401` on any authenticated request signs the user out in the frontend.
- Dates are ISO 8601 strings. IDs are strings (MongoDB `_id` → expose as `id`).
- Prices are in rupees (numbers). Area prices are **per sq ft**; the frontend converts to sq m itself.

## Data shapes

**User** (never include password hashes):
```json
{ "id": "usr_1", "name": "Priya Sharma", "initials": "PS", "email": "priya@example.com",
  "phone": "9812345678", "city": "Pune", "homeType": "3 BHK apartment", "bio": "",
  "avatar": "https://…/avatar.jpg", "role": "user", "status": "active",
  "createdAt": "2026-11-24T10:00:00.000Z", "lastLoginAt": "2026-11-24T10:00:00.000Z" }
```
`role`: `user` | `admin` · `status`: `active` | `suspended`

**Quote request:**
```json
{ "ref": "VY-2026-12345", "service": "Painting contractors", "area": "Living room",
  "work": "Interior repaint", "budget": "₹1L – ₹3L", "timeline": "1–3 months",
  "vendor": "Brushwork Painting Co.", "contactName": "Priya", "contactEmail": "…",
  "contactPhone": "98…", "city": "Pune", "userId": "usr_1", "userName": "Priya Sharma",
  "userEmail": "…", "status": "New", "createdAt": "…" }
```
`status`: `New` | `Contacted` | `Quoted` | `Closed`

**Catalogue item:** see `src/data/*.js` for the full field list of each type, and `src/services/normalize.js` for the defaults the UI fills in. Every item has `id`, `type`, `title`, and usually `image`, `description`, and either `price` or `priceMin` + `priceMax` (+ `priceUnit`).
Types: `interior`, `kitchen`, `wardrobe`, `material`, `wall`, `paint`, `palette`, `ceiling`, `light`, `door`, `furniture`, `package`, `vendor`.

## Endpoints

### Auth
| Method | Path | Body | Response |
|---|---|---|---|
| POST | `/auth/register` | `{ name, email, phone?, city?, password }` | `201 { token, user }` · `409` if email exists |
| POST | `/auth/login` | `{ email, password }` | `{ token, user }` · `401` wrong details · `403` suspended |
| GET | `/auth/me` 🔒 | – | `{ user }` |
| POST | `/auth/logout` 🔒 | – | `204` (invalidate token if you keep a denylist) |
| POST | `/auth/forgot-password` | `{ email }` | `204`. Always succeed; store a reset request if the email exists |

Password rules (enforce on the server too): at least 8 characters, with a letter and a number. Hash with bcrypt.

### Signed-in user 🔒
| Method | Path | Body | Response |
|---|---|---|---|
| PATCH | `/users/me` | any of `{ name, email, phone, city, homeType, bio, avatar }` | `{ user }` |
| POST | `/users/me/password` | `{ currentPassword, newPassword }` | `204` · `400 { field: "current" }` if wrong |
| POST | `/users/me/delete` | `{ password }` | `204`. Delete the user and all their data |

### Saved data 🔒
One document per user, stored by key. Keys: `favorites`, `collections`, `projects`, `budgetPlans`, `settings`, `recent`.
| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/me/data` | – | `{ favorites: [...], collections: [...], projects: [...], budgetPlans: [...], settings: {...}, recent: [...] }`. Omit keys that were never saved |
| PUT | `/me/data/:key` | `{ value }` | `204`. Replace that key's value |
| DELETE | `/me/data` | – | `204`. Clear all saved data (account remains) |

Shapes of each value: see `src/context/AppContext.jsx`. For example, a project is `{ id, name, propertyType, bhk, room, style, budget, status, cover, palette, notes, items: [{ key: "material:mat-…", qty }], createdAt, updatedAt }`.

### Quotes
| Method | Path | Body | Response |
|---|---|---|---|
| POST | `/quotes` (🔒 optional) | quote fields above (without `status`) | `201 { quote }`. Guests may submit; attach `userId` when a token is present |
| GET | `/quotes/mine` 🔒 | – | `{ quotes: [...] }` newest first |

### Contact messages
| Method | Path | Body | Response |
|---|---|---|---|
| POST | `/contact` (🔒 optional) | `{ name, email, phone?, subject, message }` | `201 { message }` with `{ id, status: "Unread", createdAt, … }` |

### Uploads 🔒
| Method | Path | Body | Response |
|---|---|---|---|
| POST | `/uploads` | multipart: `file` (JPG/PNG/WebP, ≤ 5 MB), `purpose` | `201 { url }`. Store on disk, S3 or Cloudinary |

### Catalogue
| Method | Path | Response |
|---|---|---|
| GET | `/catalog` | `{ items: { interior: [...], kitchen: [...], … } }`. Public; loaded once at start-up |

### Admin 🔒 (role `admin` only, otherwise `403`)
| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/admin/users` | – | `{ users: [ { …user, stats: { projects, favorites } } ] }` |
| GET | `/admin/users/:id/projects` | – | `{ projects: [...] }` |
| PATCH | `/admin/users/:id` | `{ role? , status? }` | `{ user }`. Refuse to demote/suspend yourself or the last admin (`400`) |
| POST | `/admin/users/:id/reset-password` | – | `{ tempPassword }` |
| DELETE | `/admin/users/:id` | – | `204`. Refuse self / last admin |
| GET | `/admin/password-resets` | – | `{ requests: [ { email, requestedAt } ] }` |
| DELETE | `/admin/password-resets/:email` | – | `204` |
| GET | `/admin/quotes` | – | `{ quotes: [...] }` |
| PATCH | `/admin/quotes/:ref` | `{ status }` | `204` or `{ quote }` |
| DELETE | `/admin/quotes/:ref` | – | `204` |
| GET | `/admin/messages` | – | `{ messages: [...] }` |
| PATCH | `/admin/messages/:id` | `{ status: "Read" \| "Unread" }` | `204` |
| DELETE | `/admin/messages/:id` | – | `204` |
| POST | `/admin/catalog/:type` | item | `201 { item }` (server may assign `id`) |
| PUT | `/admin/catalog/:type/:id` | item | `{ item }` |
| DELETE | `/admin/catalog/:type/:id` | – | `204` |

## Seeding

- Create the first admin with a seed script (e.g. `admin@veyra.com`). Don't hard-code passwords in the frontend.
- Seed the catalogue from `src/data/*.js`: the same arrays the frontend uses in local mode.

## CORS

Allow your frontend origin (e.g. `http://localhost:5173`) with headers `Authorization, Content-Type` and methods `GET, POST, PUT, PATCH, DELETE`.
