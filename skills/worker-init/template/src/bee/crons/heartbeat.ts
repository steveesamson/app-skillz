import { defineCron, log } from 'appbee';

export default defineCron({
	key: 'heartbeat',
	name: 'Heartbeat',
	schedule: '0 * * * *', // on the hour
	timeZone: '', // the server's time zone
	enabled: true,
	immediate: true,
	task: () => {
		log.info('Worker is alive');
	}
});
