import { join } from 'node:path';
import { closeWorker, log, utils, work, workerState } from 'appbee';
import heartbeat from './bee/crons/heartbeat.js';

await work(join(import.meta.dirname, 'bee'), () => {
	const { useWorker, job } = workerState();
	const { add } = utils.useCronMaster;

	// One processJob per queue: return for success, throw to mark the job failed.
	useWorker('ping').processJob(async ({ data }) => {
		await job.ping(data);
	});

	// appbee does not load crons/ by itself.
	add(heartbeat);

	log.info('Worker started');
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
	process.once(signal, async () => {
		utils.useCronMaster.stopAll();
		await closeWorker(); // running jobs finish first
		process.exit(0);
	});
}
