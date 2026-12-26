<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { resolve } from '$app/paths';
	import { Offline } from 'svesta';
	import Toast from '#lib/core/toast.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	const signOut = async () => {
		await fetch(resolve('/session'), { method: 'DELETE' });
		// A full load also drops the socket, which keeps the token it connected with.
		location.assign(resolve('/'));
	};
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<Toast />
<header class="navbar border-b border-base-300 bg-base-100 px-4">
	<a class="flex-1 text-lg font-semibold" href={resolve('/')}>__APP_NAME__</a>
	{#if data.currentUser}
		<a class="btn btn-ghost" href={resolve('/(authed)/dashboard')}>Dashboard</a>
		<button class="btn btn-ghost" onclick={signOut}>Sign out</button>
	{:else}
		<a class="btn btn-ghost" href={resolve('/login')}>Sign in</a>
	{/if}
</header>

<main class="mx-auto w-full max-w-5xl p-4">
	{@render children()}
</main>

<Offline>
	<p class="fixed bottom-4 left-4 alert alert-warning">You're offline.</p>
</Offline>
