# Veyra: Complete Home Interior & Design Platform

**Your home. Your vision. Everything in one place.**

Veyra is a React + Vite web app for homeowners, renovators and new-home buyers. It brings interior inspiration, modular kitchens, wardrobes, surfaces, furniture, budgets, projects, vendor discovery, user accounts and an admin dashboard together in one place.

The frontend is complete and **backend-ready**. It runs on its own today, storing data in the browser. Set one environment variable and it talks to your Express API instead (see [Connecting a backend](#connecting-a-backend)).

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve the production build
```

Requires Node 18+.

**Stack:** React 18, Vite 5, React Router 6, Lucide icons, and hand-written CSS (design tokens in `src/styles/base.css`).

## Accounts & admin

- **Sign up / sign in** at `/register` and `/login`, with validation, a password-strength meter, show/hide password and "keep me signed in".
- **Saved data is per user.** Favourites, collections, projects, budget plans, history, settings and quote requests belong to each account. Visitors can browse; saving prompts them to sign in and returns them to the same page.
- **Profile:** photo upload, details, quote status, change password, area units (sq ft / sq m), clear data, delete account.
- **Forgot password:** sends a request to the admin, who issues a temporary password.

### Default admin (local mode)

| Email | Password |
|---|---|
| `admin@veyra.com` | `Admin@123` |

Change it after first sign-in (Profile → Account & security). With a real backend, create the admin with a seed script instead.

### Admin dashboard (`/admin`)

- **Overview:** totals, sign-ups for the last 7 days, newest members, items needing attention.
- **Users:** search and filter; make or remove admins; suspend or re-activate; reset passwords; view projects; delete. Safety rules: you can't demote, suspend or delete yourself, and there is always at least one admin.
- **Quotes:** every request with full details, plus status (New / Contacted / Quoted / Closed). Users see the status in their profile.
- **Messages:** contact-form inbox with read/unread and delete.
- **Password resets:** pending "forgot password" requests.
- **Catalogue:** add, edit and delete products, materials, packages and vendors across 12 types, with image upload and validation. Changes appear across the site immediately.

## Pages

| Area | Route |
|---|---|
| Home, Explore, Rooms | `/`, `/explore`, `/rooms`, `/rooms/:slug` |
| Interiors, Kitchens, Wardrobes | `/interiors`, `/modular-kitchen`, `/wardrobes` |
| Materials, Walls & paint, Compare | `/materials`, `/walls-paint`, `/compare` |
| Ceiling & lighting, Doors, Furniture | `/ceiling-lighting`, `/doors-partitions`, `/furniture` |
| Ready solutions, Before & after | `/ready-solutions`, `/transformations` |
| Vendors, Quote request | `/vendors`, `/vendors/:id`, `/quote` |
| Design studio, Budget planner | `/design-studio`, `/budget-planner` |
| Projects, Favourites, Collections 🔒 | `/projects`, `/favorites`, `/collections` |
| Profile 🔒, Admin 🔒 (admin) | `/profile`, `/admin` |
| Account | `/login`, `/register`, `/forgot-password` |
| Company | `/about`, `/contact`, `/terms`, `/privacy` |
| Search | `/search` (or ⌘/Ctrl + K) |

Every page sets its own browser-tab title, and pages load only when opened.

## Connecting a backend

1. Build an API that follows **[`docs/API.md`](docs/API.md)**: every endpoint, request and response the frontend uses.
2. Copy `.env.example` to `.env` and set `VITE_API_URL=http://localhost:5000/api`.
3. Restart `npm run dev`.

That's it: no page code changes. With `VITE_API_URL` unset, the app falls back to browser storage.

How it works:
- `src/api/client.js` is a fetch wrapper. It adds the base URL and the `Authorization: Bearer` token, handles timeouts, turns error responses into readable messages, and signs the user out on a `401`.
- `src/services/*.js` are async functions, each with an API branch and a local branch (`src/services/local/`).
- The app loads the catalogue, the session and the user's saved data at start-up, with a loading screen and a retry on failure. Every form shows a "Saving…" state and server errors.
- Saved data is synced to `PUT /me/data/:key` (batched every 400 ms, and flushed when the page closes).

## Project structure

```
docs/API.md          REST contract for the backend
.env.example         VITE_API_URL setting
src/
  api/               config.js (env), client.js (fetch wrapper, token, errors)
  services/          catalog, auth, userData, quotes, contact, uploads: async, API or local
    local/           browser implementations (localStorage)
    normalize.js     fills defaults for catalogue items from any source
  context/           CatalogContext, AuthContext, AppContext (user data), ToastContext
  components/
    layout/          Navbar, MobileDrawer, SearchOverlay, Footer, Layout
    common/          cards, CatalogView, FilterPanel, Modal, ImageInput, BootScreen, ErrorState…
    auth/            Guards (RequireAuth, RequireAdmin, GuestOnly), AuthShell, PasswordField
    admin/           CatalogueManager, catalogSchema (editor fields & validation)
    projects/        ProjectForm, ProjectCard
  data/              sample catalogue (also the seed data for your database)
  pages/             one file per route
  utils/             currency (₹ en-IN), units (sq ft/sq m), storage, filters, sha256, helpers
  styles/            base, components, layout, pages
```

## Security note (local mode)

Without a backend, accounts live in each browser's localStorage. Passwords are stored as salted SHA-256 hashes, but anyone with access to the browser can read or change that data, and accounts don't sync between devices. That's fine for development and demos. For real users, connect the backend: hash passwords with bcrypt, issue JWTs, and enforce admin rules on the server.

## Images

Interior photography loads from Unsplash. Every image has a fallback, so a missing photo shows a warm labelled tile instead of a broken image. Material swatches are drawn in CSS and work offline. Uploaded images (profile photos, covers, catalogue items) are resized in the browser in local mode, and sent to `POST /uploads` in API mode.
