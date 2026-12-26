import { log, type RequestHandler } from 'appbee';

const requestLog: RequestHandler = (req, _res, next) => {
	log.info(`${req.method} ${req.path}`);
	next?.();
};

export default requestLog;
