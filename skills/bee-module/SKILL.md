---
name: bee-module
description: Add a module (model, controller and policy entry) to an appbee server. Use when adding a resource, REST endpoint, or stored record type to an appbee app.
---

# bee-module

A module is a folder in the server's `modules/`: `model.ts` describes the record, `controller.ts` its routes.

Reference: the [appbee repo](https://github.com/steveesamson/appbee). Read `https://raw.githubusercontent.com/steveesamson/appbee/v<installed version>/README.md`, and `src/lib` at the same tag for what it leaves out. Section names below are from that README.

## Steps

### 1. Read the app

Read `config/store.ts` (which store, MongoDB or SQL), `config/policy.ts`, `config/application.ts` (`mountRestOn`) and one existing module, and follow its habits. In a project with a worker, work in the server's folder: the worker's copy is overwritten.

### 2. Name the folder

| Folder | Model and `Route` name | Broadcast room |
| --- | --- | --- |
| `notes` | `Notes` | `notes` |
| `order_items` | `OrderItems` | `order_items` |

Use lowercase plural, words split by `_`; kebab-case folders don't load properly. The folder is also the collection or table name. Every folder in `modules/` needs a `controller.ts`: a model with no routes gets one containing `export {};`.

### 3. Write the model

```ts
// modules/notes/model.ts (MongoDB)
import { defineModel, v, x, type Infer } from 'appbee';

const schema = v.object({
	id: x.objectId(),
	title: v.pipe(v.string(), v.trim(), v.nonEmpty()),
	authorId: v.optional(x.objectId()), // set by definePreCreate
	createdAt: v.optional(v.string())
});

export type Note = Infer<typeof schema>;

export default defineModel<typeof schema>({
	schema,
	insertKey: 'id',
	uniqueKeys: ['id'],
	searchPath: ['title'], // what ?search= looks in
	orderBy: 'id',
	orderDirection: 'DESC'
});
```

- Ids, and fields that hold ids, are `x.objectId()` on MongoDB and `v.number()` on SQL. With `v.string()` on MongoDB, `/notes/:id` matches nothing.
- A field the server fills must be `v.optional(...)`: the body is validated before `definePreCreate` runs, so a required one always answers 400.
- Clients can send, read and filter by every field in the schema. Put secrets in `excludes`; step 4 covers fields clients may read but not set.
- `uniqueKeys` tells appbee which filters return one record. It creates no index and no table: use `db-migrate` for the unique index, or for SQL the table, that the model needs.

For related records, computed fields or work after a write, read [MODELS.md](MODELS.md).

### 4. Write the controller

```ts
// modules/notes/controller.ts
import { ObjectId } from 'mongodb';
import {
	Route,
	definePreCreate,
	type DeleteContext,
	type PutContext,
	type RequestHandler
} from 'appbee';

const { get, post, put, destroy } = Route('Notes', '/notes');

/** Limits the write to the caller's own record (others answer 404) and keeps its owner fixed. */
const ownOnly: RequestHandler = (req, _res, next) => {
	const context = req.context as PutContext | DeleteContext;
	context.query = { ...context.query, authorId: new ObjectId(`${req.currentUser?.id}`) };
	if ('data' in context) delete context.data.authorId;
	next?.();
};

get('/:id?');
post(
	'/',
	definePreCreate((req) => ({
		authorId: new ObjectId(`${req.currentUser?.id}`),
		createdAt: new Date().toISOString()
	}))
);
put('/:id', ownOnly);
destroy('/:id', ownOnly);
```

- A route declared with no function is complete: validated, paged, answered and broadcast. Write a handler only for what the defaults can't do.
- On `get`, `put`, `patch` and `destroy`, functions run before the default handler and call `next?.()` to reach it. On `post`, a plain function **replaces** the default create; `definePreCreate`, which must be synchronous, adds fields to it.
- Guard every write. For each schema field, decide whether a client may set it: values from `definePreCreate` win over the client's, and a guard deletes the field from `context.data` on update.
- `get('/:id?')` returns everyone's records. When they are private, guard it the same way, through `context.query`.
- Declare fixed paths before `/:id?`, which matches them too.

For a handler of your own, read [HANDLERS.md](HANDLERS.md).

### 5. Open or tighten the policy

`config/policy.ts` keys are full paths without `mountRestOn`, and the most specific wins. A route it doesn't list falls to the top-level `'*'`, or is refused if there is none. Add an entry for each route that should be public (`true`) or stricter (a policy's file name in `policies/`; a name with no file stops start-up).

With `useMultiTenant: true`, `true` depends on `identify` in `config/tenants.ts` (appbee 2.5):

- Without it, a request with no token answers 401 even on a `true` route.
- With it, `true` opens the route to anyone on a tenant's hostname. Adding `identify` to an existing app opens every route already marked `true`, so review them first.
- Policies and guards check `req.currentUser`, never `req.context.tenant`, which visitors have too.

### 6. Restart and exercise it

Restart the dev server: `tsx watch` doesn't see new folders, so a new module answers 404 until then. On start appbee rewrites `types/extensions.d.ts`, which is what makes `model.Notes` type-check.

Then `pnpm check` and `pnpm lint`, and call every route:

- signed in, and again with no token;
- `post` with a missing field, and with each server-filled field set by the client;
- `put` and `destroy` on another user's record.

Done when each answers with the status you intended and a refused write changed nothing. Delete the records you made.
