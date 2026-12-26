<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { useEvents } from 'svesta';
	import { TOAST } from '#lib/core/events.ts';
	import LoginForm from '#lib/modules/auth/login-form.svelte';

	const toast = useEvents<string>(TOAST);
	let busy = $state(false);

	const onsubmit = async (credentials: { email: string; password: string }) => {
		busy = true;
		const resp = await fetch(resolve('/session'), {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify(credentials)
		});
		if (!resp.ok) {
			busy = false;
			toast.error = ((await resp.json()) as { error: string }).error;
			return;
		}
		// A full load, so the realtime socket connects with the new token. Same-site paths only.
		const next = page.url.searchParams.get('redirect_to') ?? '';
		location.assign(/^\/(?![/\\])/.test(next) ? next : resolve('/(authed)/dashboard'));
	};
</script>

<svelte:head>
	<title>Sign in</title>
</svelte:head>

<section class="mx-auto max-w-md">
	<h1 class="mb-4 text-2xl font-semibold">Sign in</h1>
	<LoginForm {busy} {onsubmit} />
</section>
