import { browser } from '$app/env';
import { PUBLIC_API_URL } from '$app/env/public';
import { resolve } from '$app/paths';
import { Transport, useGlobalQueryTransformer, type Params } from 'svesta';
import { bearer } from './bearer.ts';
import { principal } from './session.ts';

// Shared by every request on the server, so nothing request-specific goes here: a `load` passes
// its own fetch and token to Transport.instance().

// This app's own routes, for stores with `transportContext: 'app'`.
Transport.configure({
	context: 'app',
	BASE_URL: browser ? new URL(resolve('/'), location.origin).href.replace(/\/$/, '') : ''
});

// The API, for every other store.
Transport.configure({
	BASE_URL: PUBLIC_API_URL,
	beforeSend: (headers: Params<string>) => bearer(principal())(headers),
	realTime: {
		transports: ['websocket'],
		auth: (cb) => cb({ token: principal()?.token })
	}
});

// appbee pages by offset and refuses filters its schema doesn't declare, `page` included.
useGlobalQueryTransformer((params: Params<unknown>) => {
	const query = { ...params };
	delete query.page;
	return query;
});
