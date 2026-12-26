import { Route, StatusCodes, appState } from 'appbee';

const { get } = Route('Users', '/users');

get('/me', async (req, res) => {
	const { model } = appState();
	const Users = model.Users(req);
	const { data, error, status } = await Users.find({ query: { email: req.currentUser?.email } });
	if (error) {
		return res.status(status ?? StatusCodes.INTERNAL_SERVER_ERROR).json({ error });
	}
	if (!data) {
		return res.status(StatusCodes.NOT_FOUND).json({ error: 'This account no longer exists.' });
	}
	res.status(StatusCodes.OK).json({ data });
});
