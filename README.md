# app-skillz

Agent skills for building an app with SvelteKit on the client and [appbee](https://github.com/steveesamson/appbee) on the server.

| Skill | Does |
| --- | --- |
| [web-init](skills/web-init/SKILL.md) | Scaffolds a SvelteKit app: sign-in, guarded routes, svesta, microkit |
| [form](skills/form/SKILL.md) | Builds a form with microkit, or microform for custom markup |
| [svesta](skills/svesta/SKILL.md) | Loads data and manages client state |
| [server-init](skills/server-init/SKILL.md) | Scaffolds an appbee API: store, token auth, policies |
| [worker-init](skills/worker-init/SKILL.md) | Scaffolds the worker that runs an appbee server's jobs and crons |
| [bee-module](skills/bee-module/SKILL.md) | Adds a module: model, controller, policy |
| [db-migrate](skills/db-migrate/SKILL.md) | Writes and runs a database migration, on SQL or MongoDB |
| [bee-plugin](skills/bee-plugin/SKILL.md) | Adds a plugin for the server and worker |
| [bee-job](skills/bee-job/SKILL.md) | Adds a job or cron, and queues it |

For a new product, start with `server-init`, then `web-init`; add `worker-init` when something needs to run in the background.

## Install

From the project that should receive them:

```bash
pnpm dlx skills add steveesamson/app-skillz
```

## Versions

Written for and tested with SvelteKit 3, Svelte 5 and:

- [appbee](https://github.com/steveesamson/appbee) 2.3; `db-migrate` needs 2.4
- [svesta](https://github.com/steveesamson/svesta) 1.3.1
- [microkit](https://github.com/steveesamson/microkit) 3.0.2
- [microform](https://github.com/steveesamson/microform) 2.3

The skills send the agent to these repos, at the tag of the installed version, for anything they don't cover.

## License

[MIT](LICENSE)
