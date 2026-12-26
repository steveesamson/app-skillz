import '#lib/core/transport.ts';
import { useSession } from '#lib/core/session.ts';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = async ({ data }) => {
	const users = data.currentUser ? [data.currentUser] : [];
	await useSession().sync({ data: users, recordCount: users.length, pages: 1, page: 1 });
	return data;
};
