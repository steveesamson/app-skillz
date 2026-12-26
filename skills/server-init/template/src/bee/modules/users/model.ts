import { defineModel, v, x, type Infer } from 'appbee';

const schema = v.object({
	id: x.objectId(),
	email: v.pipe(v.string(), v.trim(), v.toLowerCase(), v.email()),
	fullName: v.pipe(v.string(), v.trim(), v.nonEmpty()),
	password: v.string(),
	role: v.string(),
	createdAt: v.optional(v.string())
});

export type User = Infer<typeof schema>;

export default defineModel<typeof schema>({
	schema,
	insertKey: 'id',
	uniqueKeys: ['id', 'email'],
	searchPath: ['fullName', 'email'],
	excludes: ['password']
});
