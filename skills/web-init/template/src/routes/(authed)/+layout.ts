import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = async ({ parent, url }) => {
	const { currentUser } = await parent();
	if (!currentUser) {
		redirect(303, `${resolve('/login')}?redirect_to=${encodeURIComponent(url.pathname)}`);
	}
	return { currentUser };
};
