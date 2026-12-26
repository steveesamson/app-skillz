import type { Handle } from '@sveltejs/kit/hooks';
import { readSession } from '#lib/server/session-cookie.ts';

export const handle: Handle = ({ event, resolve }) => {
	event.locals.currentUser = readSession(event.cookies);
	return resolve(event);
};
