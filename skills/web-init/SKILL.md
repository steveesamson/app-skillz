---
name: web-init
description: Scaffold a new SvelteKit app wired to an appbee API with svesta, microkit forms, session sign-in and realtime. Use when starting a web client, frontend or Svelte app from nothing.
---

# web-init

Runs `sv create`, then lays a working client over it: sign-in and sign-out, an `(authed)` route group, svesta's transport, toasts, and Tailwind with daisyUI, which microkit's components need.

An existing SvelteKit app is past this skill: use `form` and `svesta` on it.

## Steps

### 1. Settle name, folder and API

Take the name and folder from the request. The API address includes appbee's `mountRestOn`: a `server-init` server is `http://localhost:3000/bee`.

### 2. Scaffold

Create the project (these options keep `sv` from prompting):

```bash
pnpm dlx sv@latest create <app folder> --template minimal --types ts --add prettier eslint vitest="usages:unit" tailwindcss="plugins:typography" sveltekit-adapter="adapter:auto" --package-manager pnpm --no-install --no-dir-check --no-download-check
```

Then, from the app's folder:

```bash
node <this skill's folder>/scripts/scaffold.mjs --dir . --name <package-name>
pnpm add svesta@^1.3.1 @steveesamson/microform@^2.3.2 @steveesamson/microkit@^3.1.0
pnpm add -D daisyui@^5.8.0
cp .env.example .env
pnpm format
```

The script replaces the four files `sv` generated that the template owns, and stops without writing if any other target exists. Set `PUBLIC_API_URL` in `.env`.

If the host is known, pick its adapter now (`adapter:node`, `adapter:vercel` and so on); `auto` can't build for a plain Node server.

### 3. Match the API

The template expects `POST /auth/signin` with `{ data: { email, password } }`, answering `{ data: { id, email, fullName, role, token } }`, as `server-init` does. For any other API, change `CurrentUser` in `src/lib/modules/model-types.ts` and the request in `src/routes/session/[[id]]/+server.ts`.

The server's `ALLOWED_ORIGINS` must list this app's origin, `http://localhost:5173` in development.

### 4. Prove it runs

`pnpm check`, `pnpm lint`, `pnpm test` and `pnpm build`. Then, with the API running, `pnpm dev` and in a browser:

1. `/dashboard` signed out goes to `/login?redirect_to=%2Fdashboard`.
2. A wrong password shows the API's error as a toast.
3. The right one lands on `/dashboard`, greeting the user by name.
4. Reloading `/dashboard` keeps the user signed in.
5. Sign out, and `/dashboard` redirects again.

Done when all five hold and the page is styled: unstyled fields mean the `@source` path in `src/routes/layout.css` misses microkit. In development, `ownership_invalid_binding` warnings from inside microkit are harmless.

## How it fits together

References: the [svesta](https://github.com/steveesamson/svesta), [microkit](https://github.com/steveesamson/microkit) and [microform](https://github.com/steveesamson/microform) repos.

- **SvelteKit 3**: options live in `vite.config.ts`, `$lib` is `#lib` and imports carry their extension (`#lib/core/events.ts`), and environment variables are declared in `src/env.ts` and read from `$app/env/public`.
- **Session**: an httpOnly cookie set by `routes/session/[[id]]/+server.ts`, read in `hooks.server.ts` and passed down as `currentUser`. `useSession()` in `lib/core/session.ts` is the store over it: `save` signs in, `destroy` signs out, `result.data` holds the user. The API verifies the token; the cookie is not proof by itself.
- **The session ends** on sign-out, when the token expires, and when the browser closes, since the cookie has no `maxAge`. A browser set to reopen its last session can restore the cookie, so `tokenExpiresIn` in the API is the hard limit: shorten it where that matters.
- **Transport**: `lib/core/transport.ts` holds the settings every request shares: the API as the default context, this app's own routes as `app`, and a query transformer that appbee needs. A `+server.ts` that calls the API imports it too, since the layout may not have loaded.
- **Requests and shared state in components go through `useStore`**, which sends them over the transport and answers `{ data, error }` instead of throwing. For a route of this app, add `{ transportContext: 'app' }`. A `load` or `+server.ts` uses `Transport.instance({ fetch, beforeSend })`. `$state` is for what only one component needs, such as an open menu.
- **Toasts**: the root layout draws microkit's `Toast` once. Any component shows one through `useEvents<string>(TOAST)`, from `lib/core/events.ts`: set its `value` for a success or its `error` for a failure.
- **Features** go in `src/lib/modules/<feature>/`, pages that need a sign-in under `src/routes/(authed)/`.

Next: `svesta` for data, `form` for forms.
