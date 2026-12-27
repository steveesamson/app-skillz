---
name: svesta
description: Fetch data and manage client state in SvelteKit with svesta. Use when loading records in a page, building a list with paging, search, saving or deleting, showing live updates, or sharing events between components.
---

# svesta

| Need | Use |
| --- | --- |
| Data for the first render | `Transport.instance({ fetch, beforeSend })` in `load` |
| A list people page, search, save to, delete from, or watch live | `useStore`, seeded from that `load` |
| One request that isn't a list | `useStore(name).get / post(path, params)` in a component, `Transport.instance({ fetch, beforeSend })` in a `load` or `+server.ts` |
| A value shared between components, such as a toast | `useEvents` |

Reference: the [svesta repo](https://github.com/steveesamson/svesta). Read `https://raw.githubusercontent.com/steveesamson/svesta/v<installed version>/README.md`, and `src/lib` at the same tag for what it leaves out.

What follows is for svesta 1.3.1 or later with an appbee API, in an app from `web-init`.

First check that the app calls `Transport.configure`, in `lib/core/transport.ts` or `routes/+layout.ts`. If it doesn't, read [SETUP.md](SETUP.md).

## Load on the server

```ts
// routes/(authed)/notes/+page.ts
import { Transport } from 'svesta';
import { bearer } from '#lib/core/bearer.ts';
import type { Note } from '#lib/modules/notes/types.ts';
import type { PageLoad } from './$types';

const LIMIT = 20;

export const load: PageLoad = async ({ fetch, parent }) => {
	const { currentUser } = await parent();
	const api = Transport.instance({ fetch, beforeSend: bearer(currentUser) });
	const { data = [], recordCount = 0, error } = (await api.get('/notes', {
		limit: LIMIT,
		orderBy: 'id',
		orderDirection: 'desc'
	})) as { data?: Note[]; recordCount?: number; error?: string };
	return {
		notes: { data, recordCount, error, limit: LIMIT, page: 1, pages: Math.ceil(recordCount / LIMIT) }
	};
};
```

- `await parent()` comes first: it runs the auth guard and brings the user.
- Pass the request's `fetch` and token to `instance`. `Transport.configure` is shared by every visitor on the server, so nothing about one request goes there.
- Requests resolve with `error` and don't throw. Handle it: show it, or `error(status, message)` from `@sveltejs/kit`.

## Keep it in a store

```svelte
<script lang="ts">
	import { useEvents, useStore } from 'svesta';
	import { TOAST } from '#lib/core/events.ts';
	import type { Note } from '#lib/modules/notes/types.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const toast = useEvents<string>(TOAST);
	// initData seeds the store once; the store owns the list after that.
	// svelte-ignore state_referenced_locally
	const notes = useStore<Note>('notes', {
		params: { limit: data.notes.limit },
		orderAndBy: 'desc|id',
		initData: data.notes
	});
	const result = $derived(notes.result);

	// appbee's reply has no `page`, so result.page is empty after a fetch.
	let page = $state(1);
	const goTo = async (to: number) => {
		await notes.pageTo(to);
		if (!notes.result.error) page = to;
	};

	const save = async (note: Note) => {
		const { error, message } = await notes.save(note);
		if (error) toast.error = error;
		else toast.value = message ?? 'Saved';
	};
</script>

<input
	type="search"
	aria-label="Search"
	oninput={(e) => {
		page = 1;
		notes.search(e.currentTarget.value);
	}}
/>
{#each result.data ?? [] as note (note.id)}
	<p>{note.title} <button onclick={() => notes.destroy(note)}>Delete</button></p>
{/each}
<button disabled={page <= 1} onclick={() => goTo(page - 1)}>Previous</button>
{page} / {result.pages}
<button disabled={page >= result.pages} onclick={() => goTo(page + 1)}>Next</button>
```

- The order and limit in `load` and in the store must agree, or page 2 won't follow page 1.
- Read through `notes.result`; destructuring it loses reactivity.
- `save` sends PUT when the record has an `id`, else POST. The list changes only if the store has synced or had `initData`, and the reply carries `data`.
- `search` waits 500 ms by itself. `filter({ status: 'open' })` stays until `filter({})`.
- In the browser, stores are cached by resource, params, order and includes: the same call in two components gives the same store.
- For a path that isn't the module's name, name the module's folder so live updates match: `useStore('order-items', { namespace: 'order_items' })`.

### Endless lists

`more()` appends the next page; show its button while `result.data.length < result.recordCount`. `search` and `filter` start the list again.

A record added since the last fetch shifts the pages, so `more()` can bring one twice and break a keyed `{#each}`. Render `[...new Map(rows.map((r) => [r.id, r])).values()]`.

## Live updates

With `realTime` configured, store requests go over the socket once it connects, and every store follows the changes appbee broadcasts, with no code in the page. `notes.on('create', fn)` reacts to one, and returns the function that stops it: return that from an `$effect`.

The socket keeps the token it connected with, so signing in or out needs a full page load (`location.assign`), as `web-init` does.

## Events

`useEvents<T>(name)` gives the same `value` and `error` to every component using that name. Keep names in `#lib/core/events.ts`. The `TOAST` event is drawn by microkit's `<Toast {toast} />` in the root layout. On the server nothing is shared, so set them in the browser only.

## Uploads

To save a form with files, chain `.s3(files, data).save().cleanup()`: "S3 uploads" in the README. The server side is appbee's [`use.media`](https://github.com/steveesamson/appbee#uploads-to-s3).

## Done when

`pnpm check` and `pnpm lint` pass and, in a browser against the real API: the first page is in the HTML source, page 2 differs from page 1, a search narrows the list, a save and a delete show without a reload, and a failed request shows its error.
