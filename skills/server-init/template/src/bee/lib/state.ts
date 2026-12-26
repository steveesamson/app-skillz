import { appState, workerState } from 'appbee';

/**
 * The running process's models, plugins and queues. Models and plugins run in the server and in
 * the worker, and appbee fills only one of the two states, so shared code reads this one.
 * Call it inside functions: at import time neither state is filled.
 */
export const beeState = () => {
	const server = appState();
	return server.model ? server : workerState();
};
