# Tenants

With `useMultiTenant: true`, two folders matter:

| Folder | Runs on |
| --- | --- |
| `migrations/core` | The shared database: the tenants' records, plans |
| `migrations/tenant` | Every tenant's database |

A model with `store: 'core'` belongs to the first, and one with no `store` to the second.

`pnpm run migrate` does `core`, then every tenant: those in `config/store.ts` and those that `list()` in `config/tenants.ts` gives, each opened with the connection from `resolve()`. If `config/tenants.ts` has no `list()`, add one; without it the command stops.

- **Every other connection in `config/store.ts` counts as a tenant** unless it has a folder of its own in `migrations/`. For one that isn't a tenant's, such as a reporting database, add that folder with a numbered migration whose `up` is `async () => {}`. An empty folder is lost in the build.
- Prove a change on one tenant first: `pnpm run migrate --tenant <name>`, and `down --tenant <name>`. `--tenant '*'` is every tenant, without `core`.
- One tenant's failure doesn't stop the others. The command prints each failure and exits with 1; run it again after the fix.

## A tenant the command can't find

`list()` and `resolve()` leave out a tenant that isn't registered yet or is suspended. Migrate it from code, by its connection, which uses `migrations/tenant` in a multi-tenant app:

```ts
// in a worker job
import { migrate, workerState } from 'appbee';

const { env } = workerState();
await migrate(env.BASE_DIR, { connection: { type: 'pg', host, user, password, database } });
```

It throws when a migration fails. Order matters: a new tenant is created, migrated, then registered; a suspended one is migrated, then activated. That way no request reaches a database that isn't ready.

The first argument is the folder that holds `migrations/`. The worker's sync brings the server's migrations along. From code, `NODE_ENV` must be `development` to read `.ts` files. Don't pass `store` or `tenant` with `connection`.

The README's "Migrating by connection" and "Adding tenants without a restart" have complete jobs.
