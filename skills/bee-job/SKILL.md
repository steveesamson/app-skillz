---
name: bee-job
description: Add a background job or cron to an appbee worker and queue it from the server. Use when appbee work should leave the request, or run on a schedule.
---

# bee-job

The server puts data on a named queue in Redis; the worker's `processJob` for that queue runs a job.

Reference: the [appbee repo](https://github.com/steveesamson/appbee). Read `https://raw.githubusercontent.com/steveesamson/appbee/v<installed version>/README.md`, and `src/lib` at the same tag for what it leaves out. The sections are "Jobs", "Crons" and "Server and worker".

No worker yet (no file calling `work(`)? Run `worker-init` first. For work on a schedule rather than from an event, read [CRONS.md](CRONS.md).

## Steps

### 1. Name the queue, in the server

Both sides must use the same string, so it lives in one file that the worker's sync copies:

```ts
// server: constants/queues.ts in the base folder
export const NOTE_CREATED = 'noteCreated';
```

### 2. Write the job, in the worker

```ts
// worker: src/bee/jobs/summarise-note.ts
import { ObjectId } from 'mongodb';
import { workerState, type Job } from 'appbee';

type NoteRef = { id: string };

export const summariseNote: Job<NoteRef> = async ({ id }) => {
	const { model, useBus } = workerState();
	const { data, error } = await model.Notes({}).update({
		query: { id: new ObjectId(id) },
		data: { summary: '…' }
	});
	if (error) throw new Error(error);
	useBus().broadcast({ verb: 'update', room: 'notes', data }, 'authenticated');
};

declare global {
	interface Jobs {
		summariseNote: Job<NoteRef>;
	}
}
```

- Every named export in `jobs/` becomes `job.<name>`: export jobs only, with names unique across files.
- The payload travels as JSON. Send ids, not records; a MongoDB id arrives as a string.
- Throw to fail. Model calls return `error` instead of throwing, so an unchecked one counts as success.
- `publishUpdate` and its siblings broadcast nothing in the worker. `useBus().broadcast` updates open pages; `room` is the module's folder name. `'authenticated'` reaches **every** signed-in user, so leave out records that are private to one.
- Make it safe to run twice: check whether the work is already done, or write the same result again.

### 3. Attach it to the queue

In the worker's `work(...)` callback, once per queue name:

```ts
useWorker(NOTE_CREATED).processJob(async ({ data }) => {
	await job.summariseNote(data);
});
```

### 4. Queue it, in the server

In a handler, or in a model's `postCreate`, `postUpdate` or `postDestroy` to cover every route that writes:

```ts
const { useQueue } = appState(); // beeState() in a model
await useQueue!(NOTE_CREATED).addJob({ id: `${note.id}` });
```

`useQueue` exists only when the server has `config/bus.ts`. A queued job starts as soon as the worker is free, and a failed one is kept but not run again: appbee has no delay or retry option, so work that needs either handles it in the job or a cron.

### 5. Prove it end to end

`pnpm run sync && pnpm check && pnpm lint` in the worker, `pnpm check` in the server, and restart both: neither watcher sees new files. Trigger it the way a user would, and confirm the **effect** (the changed record, the sent message), not just a log line. Then check that a bad job fails instead of passing silently: with the worker stopped, trigger it and delete the record, then start the worker. The failure and its reason are in Redis, under `bull:<queue>:failed`.

If the job would reach real people or accounts, use test mode or ask first.
