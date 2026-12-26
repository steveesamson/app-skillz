# Beyond a plain model

## Related records

On MongoDB, attach them in `resolveResult`, which runs on every find:

```ts
import { utils, type IncludeMap, type ResolveData } from 'appbee';
import { beeState } from '../../lib/state.js';

// inside defineModel({ ... })
async resolveResult(input: ResolveData<Note>, includeMap: IncludeMap) {
	const { model } = beeState();
	const load = utils.useDataLoader<Note>();
	return load({
		name: 'notes',
		input,
		pipeline: [
			{
				model: model.Users(this.aware!()),
				from: 'authorId',
				to: 'id',
				includes: includeMap['users'] ?? 'fullName',
				map: 'fullName=>author'
			}
		]
	});
}
```

Every option is under "Loading related records". On SQL, join in the model's `pipeline` instead: "Pipelines", which also covers records a pipeline hides from its own writes.

Models run in the worker too, where `appState()` is empty, hence `beeState()`. If the app has no `lib/state.ts`, use `appState()` while there is no worker; `worker-init` has the file.

## Work after a write

`postCreate`, `postUpdate` and `postDestroy` run after a route's write, with the records written. Queue slow work rather than doing it here (`bee-job`):

```ts
import type { AfterData, RequestAware } from 'appbee';

// inside defineModel({ ... })
async postCreate(_req: RequestAware, notes: AfterData<Note>) {
	const queue = beeState().useQueue?.(NOTE_CREATED);
	for (const { id } of notes) await queue?.addJob({ id: `${id}` });
}
```

They run from the default handlers, and from your own only when you call `publishCreate`, `publishUpdate` or `publishDestroy`.
