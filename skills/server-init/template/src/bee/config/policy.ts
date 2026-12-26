import { definePolicy } from 'appbee';

// Keys are the controller's full path, without mountRestOn. Routes not listed need a sign-in.
export default definePolicy({
	'*': 'signedIn',
	get: {
		'/health': true
	},
	post: {
		'/auth/signup': true,
		'/auth/signin': true
	}
});
