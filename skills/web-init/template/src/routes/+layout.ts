import { PUBLIC_API_URL } from '$app/env/public';
import { Transport, useGlobalQueryTransformer, type Params } from 'svesta';
import { bearer } from '#lib/core/bearer.ts';
import { session } from '#lib/core/session.svelte.ts';
import type { LayoutLoad } from './$types';

// Shared by every request on the server, so nothing request-specific goes here: a `load` passes
// its own fetch and token to Transport.instance().
Transport.configure({
	BASE_URL: PUBLIC_API_URL,
	beforeSend: (headers: Params<string>) => bearer(session.principal)(headers),
	realTime: {
		transports: ['websocket'],
		auth: (cb) => cb({ token: session.principal?.token })
	}
});

// appbee pages by offset and refuses filters its schema doesn't declare, `page` included.
useGlobalQueryTransformer((params: Params<unknown>) => {
	const query = { ...params };
	delete query.page;
	return query;
});

export const load: LayoutLoad = ({ data }) => {
	session.start(data.currentUser);
	return data;
};
