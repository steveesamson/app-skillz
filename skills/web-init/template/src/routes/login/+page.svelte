<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { useEvents } from 'svesta';
	import { LOADING, TOAST } from '#lib/core/events.ts';
	import { useSession } from '#lib/core/session.ts';
	import LoginForm from '#lib/modules/auth/login-form.svelte';

	const session = useSession();
	const toast = useEvents<string>(TOAST);
	const loading = useEvents<boolean>(LOADING, false);

	const onsubmit = async (credentials: { email: string; password: string }) => {
		const { error } = await session.save(credentials);
		if (error) {
			toast.error = error;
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
	<LoginForm busy={loading.value} {onsubmit} />
</section>
