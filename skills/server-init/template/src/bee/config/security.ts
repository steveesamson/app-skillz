import { defineSecret } from 'appbee';

export default defineSecret({
	core: {
		tokenSecret: process.env.APP_SECRET!,
		tokenExpiresIn: '1d'
	}
});
