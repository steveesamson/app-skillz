import { defineEnvVars } from '@sveltejs/kit/env';

// Import these from '$app/env/public' ('$app/env/private' without `public: true`).
export const variables = defineEnvVars({
	PUBLIC_API_URL: { public: true }
});
