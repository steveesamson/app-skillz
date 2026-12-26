import { PUBLIC_API_URL } from '$app/env/public';
import type { CurrentUser } from '#lib/modules/model-types.ts';
import { clearSession, writeSession } from '#lib/server/session-cookie.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, fetch, cookies }) => {
	const resp = await fetch(`${PUBLIC_API_URL}/auth/signin`, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ data: (await request.json()) as unknown })
	});
	const { data, error } = (await resp.json()) as { data?: CurrentUser; error?: string };
	if (!data) return Response.json({ error: error ?? 'Sign-in failed.' }, { status: resp.status });
	writeSession(cookies, data);
	return Response.json({ data });
};

export const DELETE: RequestHandler = ({ cookies }) => {
	clearSession(cookies);
	return new Response(null, { status: 204 });
};
