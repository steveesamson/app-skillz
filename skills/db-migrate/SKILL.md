---
name: db-migrate
description: Write and run a database migration in an appbee app, on SQL or MongoDB. Use when an appbee app needs a table, column or index, when stored records must change shape, or when a tenant's database must be brought up to date.
---

# db-migrate

A migration is a file in the base folder's `migrations/<connection>/`. `appbee migrate` runs each one once per database and records it there.

Reference: the [appbee repo](https://github.com/steveesamson/appbee). Read `https://raw.githubusercontent.com/steveesamson/appbee/v<installed version>/README.md`, and `src/lib` at the same tag for what it leaves out. The section is "Migrations"; `pnpm exec appbee --help` lists the actions and options.

## Steps

### 1. Read the app

Find the base folder: the one passed to `serve(...)`, usually `src/bee`. In it read `config/store.ts` (SQL or MongoDB, and the connection names), `config/application.ts` (`useMultiTenant`), the model concerned, and any existing `migrations/`. If `useMultiTenant` is true, read [TENANTS.md](TENANTS.md) now.

In a project with a worker, work in the server's folder: the worker's copy is overwritten.

### 2. Set it up, the first time

Skip this when `package.json` already has a `migrate` script.

1. This skill is written for appbee 2.5; migrations don't exist before 2.4. If an older one is installed, `pnpm add appbee@^2.5.0` and read the README's "Upgrading from" sections it passes.
2. On SQL, `pnpm add -D knex@^3`: only for the types, since pnpm keeps appbee's own copy out of reach.
3. Add the scripts, with the app's own base folder:

```json
"migrate": "NODE_OPTIONS='--import tsx' appbee migrate --dir src/bee --env .env",
"migrate:prod": "NODE_ENV=production appbee migrate --dir dist/bee"
```

`tsx` is there because the app's `.ts` files import each other as `.js`. `migrate:prod` reads the build, and takes its settings from the environment.

### 3. Write the migration

Name it `<date -u +%Y%m%d%H%M%S>_<what_it_does>.ts`, in the folder named like its connection in `config/store.ts`: usually `migrations/core/`. Put one change in each file.

```ts
// migrations/core/20260131090000_create_notes.ts (SQL)
import { defineMigration } from 'appbee';
import type { Knex } from 'knex';

export default defineMigration<Knex>({
	up: (db) =>
		db.schema.createTable('notes', (table) => {
			table.increments('id');
			table.string('title').notNullable();
			table.integer('authorId').unsigned().notNullable().index();
			table.string('createdAt');
		}),
	down: (db) => db.schema.dropTable('notes')
});
```

```ts
// migrations/core/20260131090000_index_users_email.ts (MongoDB)
import { defineMigration } from 'appbee';
import type { Db } from 'mongodb';

export default defineMigration<Db>({
	up: (db) =>
		db.collection('users').createIndex({ email: 1 }, { unique: true, name: 'users_email' }),
	down: (db) => db.collection('users').dropIndex('users_email')
});
```

- The table or collection is the module's folder name, unless the model sets `collection`. Give a new SQL table a column for every field of the model's schema, and a unique index for each of its `uniqueKeys`. MongoDB creates collections on first write; it needs migrations for indexes and for existing records.
- Return the work, or `await` it in an `async` function. appbee refuses a step that does neither.
- Leave `down` out when the change can't be undone, such as dropping a column. appbee then refuses to revert it.
- Migrations use `db`, never the app's models: a model changes later, and the migration must still do what it did.

**Changing what already has records.** The old version of the app runs while you migrate, so the change must suit both versions:

| Change | Do |
| --- | --- |
| Required column | Add it nullable, fill it, then `dropNullable`, in one file. The old version's inserts must fill it too, or give it a default |
| Rename or remove | This release: add the new one and copy the values, with the code writing both. A later release: drop the old one |
| New unique index | Look for duplicates first and show the user any you find: the index fails on them |

**Making it repeatable.** A migration that fails on MySQL, Oracle or MongoDB can be half done, and runs again from its start. There, guard each step: `hasTable` or `hasColumn` on SQL, and on MongoDB a filter that skips finished records, such as `{ active: { $exists: false } }`. PostgreSQL, SQLite and SQL Server undo a failed run, except for a migration with `transaction: false`, which `create index concurrently` needs.

### 4. Prove it both ways

Check which database `.env` points at. Run freely on a local development one; ask the user before touching any other.

1. `pnpm run migrate status` lists your file as pending.
2. `pnpm run migrate`, then look at the database itself: the columns, the index, or a changed record.
3. `pnpm run migrate down --store core`, if it has a `down`, and look again. `down` reverts everything the last `up` ran, so check that was your file alone.
4. `pnpm run migrate` once more, then again: the second run says `ran nothing`.
5. `pnpm check` and `pnpm lint`. Then exercise the module through its routes.

When records change shape, do this with records of the old shape in place.

Done when up, down and up again each left the database as intended. From here the file is frozen once it has run anywhere but your own machine: fix a mistake with a new migration.

### 5. Put it in the deploy

If the deploy has no migration step, add `pnpm run migrate:prod` after the build and before the new version starts, once per deploy rather than once per server. It exits with 1 on a failure, which must stop the deploy. `serve` and `work` never migrate.

If the app already ran in production with these tables, its first migration must accept them: `if (await db.schema.hasTable('users')) return;`.

## When it refuses

- `another process is migrating this database`: wait for it. Run `unlock --store <name>` only when the user confirms that no run is alive.
- `... ran on this database, but the file is gone`: restore the file, often one on another branch.
- `migrations/tenant is ignored`: the app has no `useMultiTenant: true`. Move the files to `migrations/core`, or set it if the app really has a database per tenant. When other folders exist this is only a warning, which the command shows with `APPBEE_LOG_LEVEL=warn`; the files don't run.

## What to tell the user

Which files you added, which databases you ran them on, anything that can't be reverted, and that production is untouched until `migrate:prod` runs there.
