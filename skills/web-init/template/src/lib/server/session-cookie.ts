import type { Cookies } from '@sveltejs/kit';
import type { CurrentUser } from '#lib/modules/model-types.ts';

const NAME = 'session';

/** A token that isn't a JWT, or has no `exp`, counts as current: the API still has the last word. */
const expired = (token: string) => {
	try {
		const claims = Buffer.from(token.split('.')[1], 'base64url').toString();
		const { exp = Infinity } = JSON.parse(claims) as { exp?: number };
		return exp * 1000 <= Date.now();
	} catch {
		return false;
	}
};

/**
 * The cookie only carries the user and token between requests; the API verifies the token.
 * One that is damaged, or whose token has expired, is cleared as if the user had signed out.
 */
export const readSession = (cookies: Cookies): CurrentUser | undefined => {
	const saved = cookies.get(NAME);
	if (!saved) return undefined;
	try {
		const user = JSON.parse(saved) as CurrentUser | null;
		if (user?.token && !expired(user.token)) return user;
	} catch {
		// Not something this app wrote.
	}
	clearSession(cookies);
	return undefined;
};

/**
 * No `maxAge` or `expires`, on purpose: the browser then deletes the cookie when it closes.
 * `secure` and `httpOnly` are SvelteKit's defaults; it relaxes `secure` on http://localhost.
 */
export const writeSession = (cookies: Cookies, user: CurrentUser) =>
	cookies.set(NAME, JSON.stringify(user), { path: '/', sameSite: 'lax' });

export const clearSession = (cookies: Cookies) => cookies.delete(NAME, { path: '/' });
