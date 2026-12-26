import { Route, StatusCodes, appState, use, utils, v, type PostContext } from 'appbee';
import type { User } from '../users/model.js';

const { post } = Route('Auth', '/auth');

const email = v.pipe(v.string(), v.trim(), v.toLowerCase(), v.email());
const signupSchema = v.object({
	data: v.object({
		email,
		fullName: v.pipe(v.string(), v.trim(), v.nonEmpty()),
		password: v.pipe(v.string(), v.minLength(10))
	})
});
const signinSchema = v.object({ data: v.object({ email, password: v.string() }) });

type StoredUser = Omit<User, 'id'> & { id: string };

const session = async ({ id, email, fullName, role }: StoredUser) => {
	const claims = { id, email, fullName, role };
	const { sign } = await utils.useToken();
	return { ...claims, token: await sign(claims) };
};

// Answers as signin does. `role` is set here, never taken from the request.
post('/signup', use.schema(signupSchema), async (req, res) => {
	const { data: input } = req.context as PostContext<Pick<User, 'email' | 'fullName' | 'password'>>;
	const { model } = appState();
	const Users = model.Users(req);

	// MongoDB has no unique index until you add one, so look first.
	const { data: taken } = await Users.find({ query: { email: input.email } });
	if (taken) {
		return res.status(StatusCodes.CONFLICT).json({ error: 'That email is already registered.' });
	}
	const { hash } = await utils.useHash();
	const { data, error, status } = await Users.create<StoredUser>({
		data: {
			...input,
			password: await hash(input.password),
			role: 'member',
			createdAt: new Date().toISOString()
		}
	});
	if (error || !data) {
		return res.status(status ?? StatusCodes.INTERNAL_SERVER_ERROR).json({ error });
	}
	res.status(StatusCodes.CREATED).json({ data: await session(data) });
});

post('/signin', use.schema(signinSchema), async (req, res) => {
	const { email, password } = (req.context as PostContext<Pick<User, 'email' | 'password'>>).data;
	const { model } = appState();
	const Users = model.Users(req);
	const { data: user, error } = await Users.find<StoredUser>({
		query: { email },
		relaxExclude: true
	});
	if (error) {
		return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error });
	}
	const { verify } = await utils.useHash();
	if (!user || !(await verify(password, user.password))) {
		return res.status(StatusCodes.UNAUTHORIZED).json({ error: 'Wrong email or password.' });
	}
	res.status(StatusCodes.OK).json({ data: await session(user) });
});
