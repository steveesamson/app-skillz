---
name: bee-plugin
description: Add a plugin to an appbee server or worker, a typed function or shared client (mail, storage, payments, access rules) reached as `plugin.<name>`. Use when appbee handlers, models or jobs need shared code or a third-party service.
---

# bee-plugin

Every **named export** of a file in the base folder's `plugins/` becomes a plugin in the server and in the worker.

Reference: the [appbee repo](https://github.com/steveesamson/appbee). Read `https://raw.githubusercontent.com/steveesamson/appbee/v<installed version>/README.md`, and `src/lib` at the same tag for what it leaves out. The section is "Plugins".

Code that only one module uses stays in that module, and pure helpers can be a plain import from `lib/`. A plugin earns its place by holding a client or state, or by being needed across modules and jobs.

## Steps

### 1. Pick the place and name

Write it in the server's `plugins/`; the worker's sync copies it. A plugin only jobs use still goes there. Names are shared across all files and a clash silently overwrites, so search `plugins/` for the name first.

### 2. Write it

A client, or anything with state, returns one shared instance, built on first use:

```ts
// plugins/audit.ts
import { log, utils, type DBAware } from 'appbee';
import { beeState } from '../lib/state.js';

class Audit {
	private static instance: Audit;
	private readonly appName = utils.useConfig('application').appName;

	static getInstance() {
		return (Audit.instance ??= new Audit());
	}

	async noteCount(aware: DBAware) {
		const { model } = beeState();
		const { recordCount = 0 } = await model.Notes(aware).find({ query: {}, limit: 1 });
		log.info(`${this.appName}: ${recordCount} notes`);
		return recordCount;
	}
}

export const audit = () => Audit.getInstance();

declare global {
	interface Plugins {
		audit: typeof audit;
	}
}
```

A stateless one is just the function, declared the same way.

- Export plugins only. Keep classes and constants unexported; types may be exported.
- Read config, environment and state inside functions, as above. At import time config and state are empty.
- `appState()` is empty in the worker and `workerState()` in the server, so shared code reads `beeState()` (`lib/state.ts`; `worker-init` has the file).
- A plugin that uses another imports its function: `import { slugify } from './text.js'`.
- Take credentials from `process.env`, add the variable names to `.env.example`, and fail with a clear message when one is missing.

### 3. Give both processes what it needs

Install its package in the server, and in the worker at the same version, with its environment variables in both. If the worker must not load it, add the file to `SKIP_PLUGINS` in the worker's `scripts/sync-bee.mjs`.

### 4. Use it

```ts
const { plugin } = appState(); // in a handler; workerState() in a job or cron
await plugin.audit().noteCount(req);
```

Call it inside the handler: at the top of a controller file, `plugin` is still undefined.

### 5. Prove it

Restart the dev server, since `tsx watch` doesn't see new files. Run `pnpm check` and `pnpm lint` in the server, and `pnpm run sync && pnpm check` in the worker. Then exercise it through one real caller, in each process that uses it. If that would send mail, charge money or write to someone's live account, use the service's test mode or ask first.
