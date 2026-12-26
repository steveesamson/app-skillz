# Crons

```ts
// worker: src/bee/crons/purge-drafts.ts
import { defineCron, workerState } from 'appbee';

export default defineCron({
	key: 'purge-drafts', // unique
	name: 'Purge drafts',
	schedule: '0 2 * * *', // five fields, or six with seconds first
	timeZone: 'Africa/Lagos', // '' for the server's
	enabled: true,
	immediate: false, // true also runs it at start-up
	task: async () => {
		const { job } = workerState();
		await job.purgeDrafts();
	}
});
```

appbee doesn't load `crons/`: import it in `src/worker.ts` and `add(purgeDrafts)` with the others. A cron nobody adds never runs, without a warning.

- Put the work in a job, so it can also be queued. `Job<void>` types one that takes nothing.
- Ask for the time zone when the hour matters to people.
- Every process that adds a cron runs it. With several worker processes, add crons in only one, for example behind an environment variable.
- Errors are logged and the schedule carries on.

To test, set `immediate: true` or `schedule: '*/10 * * * * *'`, watch it run, and set it back.

One-off runs and schedules that users create are under "A run at a set time" and "Schedules kept in the database".
