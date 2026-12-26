---
name: server-init
description: Scaffold a new appbee API server with a store, token auth, policies and example modules. Use when starting an API or backend from nothing with appbee.
---

# server-init

Scaffolds an appbee 2.5 API: `src/app.ts` serves the base folder `src/bee`, mounted on `/bee`, with sign-up and sign-in, a deny-by-default policy and a MongoDB store.

An app whose `package.json` already lists `appbee` is past this skill: use `bee-module`, `db-migrate`, `bee-plugin` or `bee-job` on it.

Reference: the [appbee repo](https://github.com/steveesamson/appbee). Read `https://raw.githubusercontent.com/steveesamson/appbee/v<installed version>/README.md`, and `src/lib` at the same tag for what it leaves out.

## Steps

### 1. Settle name, folder and store

Take the name and folder from the request; default to the current folder if it is empty. The store is MongoDB unless the user names a SQL database.

### 2. Scaffold

```bash
node <this skill's folder>/scripts/scaffold.mjs --dir <app folder> --name <package-name>
```

It writes nothing if a target file already exists and lists the clashes. Show those to the user rather than removing them.

For a SQL store, now follow [SQL.md](SQL.md). If each tenant (customer, organisation) needs a database of its own, prove the plain app first (step 4), then follow [TENANTS.md](TENANTS.md).

### 3. Install and configure

1. `pnpm install`
2. Copy `.env.example` to `.env` and fill in `APP_SECRET` with the output of `openssl rand -hex 32`, piped straight into the file so the secret is never printed.
3. Check that the database in `.env` is reachable. If there is none, ask the user where theirs is.

The template pins `mongodb` to 7 because appbee 2.5 doesn't accept 8.

### 4. Prove it runs

Run `pnpm check`, `pnpm lint` and `pnpm build`, then `pnpm dev` and call it:

| Request | Expect |
| --- | --- |
| `GET /bee/health` | 200 |
| `GET /bee/users/me`, no token | 401 |
| `POST /bee/auth/signup` `{"data":{"email","password","fullName"}}` | 201 and a token |
| `POST /bee/auth/signin`, same body | 200 and a token |
| `GET /bee/users/me`, `Authorization: Bearer <token>` | 200, no `password` |

`No model was found for module:Auth` (and `Health`) in the log is expected: those modules have no model.

Done when every row answers as listed. Stop the dev server and delete the test user you signed up.

## What to tell the user

- Every route needs a sign-in unless `src/bee/config/policy.ts` opens it.
- `ALLOWED_ORIGINS` must list the web app's origin.
- MongoDB gets no indexes from appbee. Sign-up checks for a taken email first, but two simultaneous sign-ups can both pass, so production needs a unique index on `users.email`: add it with `db-migrate`.
- Next: `bee-module` for features, `db-migrate` for tables and indexes, `worker-init` for background work, `web-init` for a client.
