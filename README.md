# Exceed Venture

One Next.js app with three parts, on one PostgreSQL database:

| Path      | What it is                                                                   |
| --------- | ---------------------------------------------------------------------------- |
| `/`       | The public website                                                           |
| `/crm`    | The team's CRM: clients, projects, invoices, mailbox, enquiries. Invite only |
| `/portal` | Where clients follow their projects and invoices                             |

## Run it locally

Needs Node 24, pnpm and Docker.

```bash
cp .env.example .env        # then fill it in
docker compose up -d postgres
pnpm install
pnpm migrate                # creates or updates the tables
pnpm dev                    # http://localhost:3000
```

Set `CRM_ADMIN_EMAIL` and `CRM_ADMIN_PASSWORD` in `.env` to get a first CRM login.

## Where things are

- `src/config`: the website's content. `catalog.ts` holds services, industries and case studies; pages, menus and the sitemap are built from it.
- `src/app/(frontend)`: website pages. `src/app/(crm)`: CRM and portal pages.
- `src/crm`: what the CRM and portal do (server actions, emails, sign-in, screens).
- `src/db`: reading and writing records. `access.ts` decides who may see or change what, and `store.ts` applies it to every call.
- `db/migrations`: the database's tables.

The website's phone, WhatsApp, email and client reviews are edited in the CRM under **Website**. Everything else on the site is edited in code.

## Changing the database

Add the next numbered file to `db/migrations`, for example `0002_add_client_notes.sql`, then run `pnpm migrate`. Never edit a file that has been deployed. If the app should use the new column, add it to `src/db/schema.ts` and `src/db/types.ts`.

## Checks

```bash
pnpm lint
pnpm test:int   # who can see what, sign-in, totals; uses a temporary database
pnpm test:e2e   # the real site in a browser
```

## Deploy

The `Dockerfile` builds the site. Each start runs the migrations first and stops with a message in the log if the database does not match.

- `NEXT_PUBLIC_SERVER_URL` must be set as a **build argument**; it is compiled in.
- `DATABASE_URL`, `CRM_ADMIN_EMAIL` and `CRM_ADMIN_PASSWORD` are needed at run time. The rest is optional and described in `.env.example`.
