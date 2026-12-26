# Setting up svesta in an app without web-init

`pnpm add svesta@^1.3.1` ([repo](https://github.com/steveesamson/svesta)), then in the root layout's universal load:

```ts
// routes/+layout.ts
import { PUBLIC_API_URL } from '$app/env/public'; // SvelteKit 2: '$env/static/public'
import { Transport, useGlobalQueryTransformer, type Params } from 'svesta';

Transport.configure({
	BASE_URL: PUBLIC_API_URL, // with appbee's mountRestOn, e.g. http://localhost:3000/bee
	beforeSend: (headers: Params<string>) => {
		// add the signed-in user's token, from browser-only state
	},
	realTime: { transports: ['websocket'], auth: (cb) => cb({ token: undefined /* the same token */ }) }
});

// appbee refuses filters its schema doesn't declare, `page` included.
useGlobalQueryTransformer((params: Params<unknown>) => {
	const query = { ...params };
	delete query.page;
	return query;
});
```

- With `realTime`, svesta must be 1.3.1 or later: before that, lists lost their filters and paging once the socket connected.
- Leave out `realTime` if the app needs no live updates.
- The token must come from state that only the browser fills: on the server this module is shared by every visitor. `web-init/template/src/lib/core/session.ts` shows one way, with a store.
- `bearer`, used in the examples, is `(user) => (headers) => { if (user) headers.authorization = `Bearer ${user.token}`; }`.
- For an API that isn't appbee, drop the query transformer, and map its reply to `{ data, recordCount }` with `useGlobalResultTransformer`.
