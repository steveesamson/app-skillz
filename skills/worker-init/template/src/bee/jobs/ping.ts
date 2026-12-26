import { log, type Job } from 'appbee';

type Ping = { from: string };

export const ping: Job<Ping> = async ({ from }) => {
	log.info(`ping from ${from}`);
};

declare global {
	interface Jobs {
		ping: Job<Ping>;
	}
}
