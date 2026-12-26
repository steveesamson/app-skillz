import type { CurrentUser } from '#lib/modules/model-types.ts';

// See https://svelte.dev/docs/kit/types#app.d.ts
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			currentUser?: CurrentUser;
		}
		interface PageData {
			currentUser?: CurrentUser;
		}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
