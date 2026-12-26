import type { Cookies } from '@sveltejs/kit';
import type { CurrentUser } from '#lib/modules/model-types.ts';

const NAME = 'session';

/** The cookie only carries the user and token between requests; the API verifies the token. */
export const readSession = (cookies: Cookies): CurrentUser | undefined => {
	try {
		return (JSON.parse(cookies.get(NAME) ?? 'null') as CurrentUser | null) ?? undefined;
	} catch {
		return undefined;
	}
};

/** `secure` and `httpOnly` are SvelteKit's defaults; it relaxes `secure` on http://localhost. */
export const writeSession = (cookies: Cookies, user: CurrentUser) =>
	cookies.set(NAME, JSON.stringify(user), { path: '/', sameSite: 'lax' });

export const clearSession = (cookies: Cookies) => cookies.delete(NAME, { path: '/' });
