# Re-Runway — Coming Soon Page (Express + Neon Postgres, on Vercel)

Your original static "coming soon" page, now with a real backend: the
"Work with us" / email signup form submits to an Express API and gets
stored in a [Neon](https://neon.tech) Postgres database instead of just
showing a fake success message.

Deployment target: **Vercel** (serverless), with a **GoDaddy** domain
pointed at it.

## What's inside

```
rerunway-app/
├── server.js          # Express app + API routes (entry point for local dev & Vercel)
├── lib/
│   └── db.js           # Shared Neon client + schema setup
├── vercel.json         # Routes all requests through server.js on Vercel
├── package.json
└── public/              # your original front end, lightly modified
    ├── index.html
    ├── index.css         (added a .error message style)
    └── index.js          (form now calls the API instead of faking success)
```

## Setup (local dev)

```bash
cd rerunway-app
npm install
```

Create a `.env` file with your Neon connection string (from the Neon
console → your project → **Connection Details**; use the **pooled**
connection string):

```
DATABASE_URL=postgresql://<user>:<password>@<host>/<db>?sslmode=require
```

Then run:

```bash
npm start
```

Then open **http://localhost:3000**.

(`npm run dev` restarts the server automatically on file changes, using
Node's built-in `--watch`.)

## How it works

- `POST /api/signup` — accepts `{ email, portfolio, roles }` from the form,
  validates the email, and inserts a row into the `signups` table in
  Postgres. Duplicate emails are rejected with a friendly "you're already
  on the list" message instead of an error.
- `GET /api/signups` — returns all signups as JSON. **This is unprotected** —
  it's there so you can eyeball the data during development
  (`curl localhost:3000/api/signups`). Add authentication (or remove the
  route entirely) before deploying this anywhere public.
- `GET /health` — simple health check, returns `{ ok: true }`.

The "roles" a visitor picks (Cloth design, Graphic design, etc.) are sent
along with their email and stored as JSONB on the same row.

## Database

Uses [`@neondatabase/serverless`](https://github.com/neondatabase/serverless)
— Neon's HTTP-based driver, built for serverless/edge environments like
Vercel functions where you don't want to hold a long-lived TCP connection
open. `lib/db.js` creates the table automatically on first request:

```sql
CREATE TABLE IF NOT EXISTS signups (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  portfolio TEXT DEFAULT '',
  roles JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

To peek at the data directly, use the **Neon console's SQL editor**, or
`psql "$DATABASE_URL"`, or just hit `GET /api/signups` (see above).

## Deploying (Vercel + Neon + GoDaddy)

1. **Push this repo to GitHub** (or GitLab/Bitbucket), then in Vercel:
   **Add New → Project**, and import it. Vercel will detect `server.js`
   via `vercel.json` and build it as a serverless function.
2. **Set the environment variable** in Vercel: Project → Settings →
   Environment Variables → add `DATABASE_URL` with your Neon pooled
   connection string. Redeploy after adding it.
3. **Point your GoDaddy domain at Vercel:**
   - In Vercel: Project → Settings → Domains → add your domain
     (e.g. `re-runway.com`).
   - Vercel will show you DNS records to add. For an apex domain
     (`re-runway.com`), add an **A record** pointing to `76.76.21.21`;
     for a subdomain (`www.re-runway.com`), add a **CNAME** pointing to
     `cname.vercel-dns.com`.
   - In GoDaddy: **My Products → DNS → Manage DNS** for the domain, and
     add/edit those records to match what Vercel showed you.
   - DNS propagation can take anywhere from a few minutes to ~48 hours.
     Vercel will show the domain as "Valid Configuration" once it sees
     the records and will auto-provision an SSL certificate.

One thing to change before going live:

1. **Protect or remove `GET /api/signups`** — right now anyone can read
   every email in your database.

## Notes

- All your original design (neo-brutalist shadows, the warehouse→runway
  dial, role pills) is untouched — only the form's submit handler changed.
- Client-side HTML5 `required` validation still runs on the email field;
  the server double-checks with its own validation too.
