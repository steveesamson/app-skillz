import { browser } from '$app/env';
import type { CurrentUser } from '#lib/modules/model-types.ts';

let principal = $state<CurrentUser>();

/**
 * The signed-in user, for code outside `load` such as Transport.configure. Browser only: on the
 * server this module is shared by every request, so read `locals` or `await parent()` there.
 */
export const session = {
	get principal() {
		return principal;
	},
	start(user?: CurrentUser) {
		if (browser) principal = user;
	}
};
