import { Route, StatusCodes } from 'appbee';

const { get } = Route('Health', '/health');

get('/', (_req, res) => {
	res.status(StatusCodes.OK).json({ data: { status: 'ok' } });
});
