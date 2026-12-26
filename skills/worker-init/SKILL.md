---
name: worker-init
description: Scaffold a new appbee worker, the separate process that runs background jobs and crons for an existing appbee server. Use when an appbee project needs its first queue, job or scheduled task.
---

# worker-init

Scaffolds a worker package beside an appbee server. The two meet in Redis: the server queues, the worker runs. The worker needs the server's models, plugins and config, so `scripts/sync-bee.mjs` copies the server's base folder into the worker's `src/bee` on every `dev` and `build`. Only `src/bee/jobs` and `src/bee/crons` are the worker's own; everything else in there is overwritten, so edit it in the server.

Needs an appbee 2.x server; without one, run `server-init` first. If a worker already exists (a file calling `work(`), use `bee-job` on it.

Reference: the [appbee repo](https://github.com/steveesamson/appbee). Read `https://raw.githubusercontent.com/steveesamson/appbee/v<installed version>/README.md`, and `src/lib` at the same tag for what it leaves out.

## Steps

### 1. Find the server's base folder

It is the folder passed to `serve(...)`, usually `src/bee`: the one holding `config/` and `modules/`.

### 2. Give the server a bus

If its `config/bus.ts` is missing:

1. Copy [bus.ts](bus.ts) there.
2. In the server package, `pnpm add redis@^6.4.0`.
3. Add `REDIS_URL` to its `.env` and `.env.example`.

From then on the server needs Redis to start. Tell the user.

### 3. Scaffold

Put the worker beside the server unless told otherwise. `SERVER_BEE` is the path from the worker's folder to the server's base folder.

```bash
node <this skill's folder>/scripts/scaffold.mjs --dir <worker folder> --name <package-name> --set SERVER_BEE=../<server>/src/bee
```

It writes nothing if a target file already exists.

### 4. Match the server

1. Install the server's database driver at the server's version, if it isn't `mongodb`.
2. Search the server's `modules/`, `plugins/`, `lib/` and `config/` for package imports, and install each at the server's version. A plugin only the server uses goes in `SKIP_PLUGINS` in `scripts/sync-bee.mjs` instead.
3. Copy `.env.example` to `.env` and give it the server's values, plus any other variable those files read. Copy them file to file, without printing them.
4. `pnpm install`.

### 5. Make shared code process-neutral

appbee fills `appState()` in the server and `workerState()` in the worker, never both. Search the server's `modules/*/model.ts`, `plugins/` and `lib/` for `appState(`. Each hit is empty in the worker: replace it with `beeState()` from the server's `src/bee/lib/state.ts`. If that file is missing, create it:

```ts
import { appState, workerState } from 'appbee';

/** The running process's state. Call it inside functions: at import time neither is filled. */
export const beeState = () => {
	const server = appState();
	return server.model ? server : workerState();
};
```

Done when the search finds only `lib/state.ts`.

### 6. Prove it runs

`pnpm run sync`, then `pnpm check`, `pnpm lint` and `pnpm build`. Then `pnpm dev`: the log must show the store connected, `Redis connected >> worker profile`, `Worker is alive` (the example cron) and `Worker started`. Restart the server too and check that it logs `Redis connected >> server profile`.

## What to tell the user

- Run one worker process while it has crons: each process that adds a cron runs it.
- `build` syncs first, so it needs the server's source beside it. `dist/` then stands alone.
- `ping` and `heartbeat` are examples; `bee-job` adds real ones.
