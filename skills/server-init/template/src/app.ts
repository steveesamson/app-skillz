import { join } from 'node:path';
import { close, serve } from 'appbee';

const app = await serve(join(import.meta.dirname, 'bee'));

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
	process.once(signal, async () => {
		await close(app);
		process.exit(0);
	});
}
