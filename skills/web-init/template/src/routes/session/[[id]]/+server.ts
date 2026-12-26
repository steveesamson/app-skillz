import '#lib/core/transport.ts';
import { Transport } from 'svesta';
import type { CurrentUser } from '#lib/modules/model-types.ts';
import { clearSession, writeSession } from '#lib/server/session-cookie.ts';
import type { RequestHandler } from './$types';

// The session store's `save` posts to /session and its `destroy` deletes /session/<id>.

export const POST: RequestHandler = async ({ request, fetch, cookies }) => {
	const { data: credentials } = (await request.json()) as { data: unknown };
	const api = Transport.instance({ fetch });
	const { data, error, status } = await api.post('/auth/signin', { data: credentials });
	if (!data) return Response.json({ error: error ?? 'Sign-in failed.' }, { status });
	writeSession(cookies, data as CurrentUser);
	return Response.json({ data });
};

export const DELETE: RequestHandler = ({ cookies }) => {
	clearSession(cookies);
	return new Response(null, { status: 204 });
};
