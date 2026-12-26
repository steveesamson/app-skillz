<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Dashboard</title>
</svelte:head>

<h1 class="text-2xl font-semibold">Hello, {data.currentUser.fullName}</h1>
