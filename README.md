# MallBuddy — Super Admin & Mall Partner Management System

A complete, frontend-only administration platform for MallBuddy, built on top of the
existing `mallbuddy.html` public website. It lets MallBuddy's central administration
onboard malls, create per-mall administrator accounts, manage partnerships, publish mall
profiles, and edit the public website — all without touching source code.

> **Prototype notice:** This is a frontend-only prototype. All data is stored in the
> browser's `localStorage` and is visible **only in the browser where it was created**.
> It is **not** shared with other visitors, there is **no real authentication**, and
> nothing is published to a server. See "Security limitations" and "Production
> requirements" below.

---

## 1. Project folder structure

```text
mallbuddy_new_interface/
├── index.html                 # redirects to the public website
├── mallbuddy.html             # existing public website (preserved + wired to data layer)
├── logo1mallbuddy.png         # MallBuddy brand logo used throughout the site
├── login.html                 # choose the Super Admin or Mall Admin sign-in
├── admin/
│   ├── login.html             # Super Admin login
│   └── dashboard.html         # Super Admin dashboard (all modules, hash-routed)
├── mall-admin/
│   ├── login.html             # Mall Partner login
│   └── dashboard.html         # Mall Admin dashboard (scoped to assigned mall)
├── mall/
│   └── mall-profile.html      # dynamic public mall profile (by slug)
├── assets/
│   ├── css/admin.css          # shared design system
│   └── js/
│       ├── store.js           # data layer (localStorage, CRUD, seed, import/export)
│       └── app.js             # auth/session, RBAC, router, UI helpers, charts
├── data/
│   └── sample-data.json       # reference data model + importable sample
└── .gitignore                 # excludes unreferenced legacy/local tooling files
```

The existing `mallbuddy.html` design, navigation, animations and forms are preserved.
The separate legacy `js` script is unused by this system and excluded from this repository
because it contains a hard-coded demo-auth hash. `admin.html` is not part of this system.

---

## 2. Admin demo logins

1. Open `login.html` and choose **Super Admin** or **Mall Partner Admin**.
2. Super Admin username: `superadmin`  ·  Password: `demo1234`

## 3. Mall Admin demo login

1. From `login.html`, choose **Mall Partner Admin**.
2. Username: `mallbuddyadmin`  ·  Password: `demo1234`
3. This account is scoped to the demo **Elements Mall** only.

> Credentials are demo-only and stored in the browser. **Do not use real passwords.**

---

## 4. Steps to onboard a new mall

1. Log in as Super Admin → **Mall Management** → **＋ Add New Mall**.
2. Fill **General Information**, **Partnership Information** and **Mall Branding**.
3. The **URL slug** auto-generates from the mall name (editable, validated for uniqueness).
4. Optionally fill **Create Mall Administrator Account** (assigned mall is automatic).
5. Click **Create mall** (or **Save as draft** to keep it unpublished).
6. On success, a summary shows the **mall URL**, **admin login URL**, role and credentials.

## 5. Steps to create a mall administrator

- During onboarding (section above), **or**
- **Mall Administrators** → **＋ Create Administrator** → choose the assigned mall.
- You can edit, activate/deactivate, reset demo credentials, reassign, or remove access.
- Passwords are never shown in the listing.

## 6. Steps to publish a mall profile

- In **Mall Management**, use the **Publish/Unpublish** (✓/✕) button per row, or set
  **Publication status = Published** in the edit form.
- Published malls appear in the public **Explore Malls** section and are reachable at
  `mall/mall-profile.html#/mall/<slug>`.
- Unpublished malls are hidden from public listings but keep their stored data.

## 7. Steps to edit the public website

1. Super Admin → **Homepage & Website**.
2. Edit Hero / About / Explore / Partnership / Footer / Sections (enable, disable, reorder).
3. **Save Draft** → **Preview** (opens the site in preview mode) → **Publish Changes**.
4. The public homepage reflects published content in this browser profile. No arbitrary
   HTML/JS is accepted. Publishing writes to localStorage; it does not deploy the site
   or update another visitor's browser.

## 8. Partnership → mall conversion

1. Public **Partner With Us** form saves an enquiry (local demo submission).
2. Super Admin → **Partnership Management** → **Approve & onboard**.
3. The onboarding form opens prefilled from the enquiry.

---

## 9. Completed functionalities

- Two-level RBAC (Super Admin vs Mall Admin) with route guards and per-mall scoping.
- Super Admin dashboard: Overview, Mall Management, Partnership Management, Mall
  Administrators, Store/Offer/Event/Facility management, Homepage & Website content,
  Feedback, Contact Enquiries, Analytics, Activity Logs, Account Settings.
- Full mall onboarding with auto slug, duplicate validation, copy URL, preview, publish.
- Automatic mall-admin account creation with copyable setup summary.
- Mall Admin dashboard: profile (limited fields), stores, offers, events, facilities,
  gallery, feedback, analytics, account settings — strictly scoped to its own mall.
- Dynamic public mall profile rendered from slug (no hardcoded per-mall pages).
- Website content editor with Save Draft / Preview / Publish and safe inputs.
- Partnership, feedback and contact modules with status workflows and internal notes.
- Analytics charts computed only from real prototype data (no fabricated metrics).
- Activity logs, data export/import, reset-demo-data with confirmation.
- Responsive premium light UI, accessible forms, safe DOM rendering (textContent),
  image upload validation (type + size), confirmation dialogs for destructive actions.

## 10. Incomplete / unavailable functionalities

- No real email delivery (forms save locally and say so).
- No shared/server persistence (localStorage only, per browser).
- No real authentication or password security (demo credentials only).
- No real visitor/revenue/engagement analytics (empty states shown instead).
- No file/server upload — images are stored as data URLs in localStorage (size-limited).
- The legacy `admin.html` and standalone `js` script are not part of this system.

## 11. Security limitations of frontend-only authentication

- Credentials, sessions and all data live in `localStorage` and are readable/editable via
  browser dev tools. Role checks are **not** a security boundary.
- Passwords are demo values, not hashed, and must never be real.
- Activity logs are **not** tamper-proof audit records.
- Do not store real API keys or secrets in the frontend.

## 12. Requirements to convert to a production system

1. **Backend + database** (shared persistence) with server-side models for every entity.
2. **Server-side authentication**: hashed passwords (bcrypt/argon2), secure sessions/JWT,
   password reset via email, MFA where appropriate.
3. **Server-side authorization** on every endpoint (never trust the client role).
4. **Object storage / CDN** for images instead of localStorage data URLs.
5. **Email service** for enquiries, feedback and credentials.
6. **Audit logging** to an append-only store.
7. **Real analytics** with explicit, consented tracking.
8. **GitHub Pages note**: hash routing (`#/mall/<slug>`) works on static hosting with no
   server rewrites. Direct paths would need a 404 fallback that can't be guaranteed on
   GitHub Pages, so hash routing is used throughout.

---

## Local persistence test (browser only)

Add a mall → refresh → data persists in the **same browser**. Log out/in → correct role
and mall assignment restored. This does **not** make the mall visible to other visitors.