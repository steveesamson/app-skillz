# SQL store

After scaffolding, before `pnpm install`:

1. In `package.json`, replace `mongodb` with the driver: `pg`, `mysql2`, `sqlite3`, `tedious` (SQL Server) or `oracledb`. For `sqlite3`, also add `sqlite3: true` under `allowBuilds` in `pnpm-workspace.yaml`.
2. In `src/bee/config/store.ts`, set `type` (`pg`, `mysql2`, `sqlite3`, `mssql`, `oracledb`) with `host`, `port`, `user`, `password` and `database`, read from `process.env`. For `sqlite3`, `database` is the file's path and the rest go. Replace `MONGO_URL` in `.env.example` to match.
3. In `src/bee/modules/users/model.ts`, change `id` from `x.objectId()` to `v.number()` and drop the `x` import.
4. appbee creates no tables. After `pnpm install`, and before proving that it runs, use `db-migrate` for the `users` table: an auto-incrementing `id`, a unique `email`, and a column for every other field of the schema.

Models here return `id` as a number, and `update` takes `data` only: the `$set` and `$inc` operators are MongoDB's.
