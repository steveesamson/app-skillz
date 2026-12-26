import { StatusCodes, type NextFunction, type Request, type Response } from 'appbee';

export default (req: Request, res: Response, next: NextFunction) => {
	if (!req.currentUser) {
		return res.status(StatusCodes.UNAUTHORIZED).json({ error: 'Please sign in.' });
	}
	next();
};
