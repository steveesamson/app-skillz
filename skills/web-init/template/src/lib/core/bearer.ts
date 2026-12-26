import type { Params } from 'svesta';

/** For `Transport.instance({ fetch, beforeSend: bearer(currentUser) })` in a `load`. */
export const bearer = (user?: { token?: string }) => (headers: Params<string>) => {
	if (user?.token) headers.authorization = `Bearer ${user.token}`;
};
