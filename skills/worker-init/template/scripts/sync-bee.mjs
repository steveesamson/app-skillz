// Copies the server's base folder into src/bee, leaving out what a worker never loads.
// jobs/ and crons/ belong to this package: they are never copied over or removed.
import fs from 'node:fs';
import path from 'node:path';

const SERVER_BEE = '__SERVER_BEE__';
const OWN = ['jobs', 'crons'];
const SERVER_ONLY = ['policies', 'middlewares', 'public'];
// Plugins that only the server uses, such as one whose package isn't installed here: 's3.ts'
const SKIP_PLUGINS = [];

const root = path.join(import.meta.dirname, '..');
const from = path.resolve(root, SERVER_BEE);
const to = path.join(root, 'src/bee');

if (!fs.existsSync(path.join(from, 'config/bus.ts'))) {
	console.error(
		fs.existsSync(from)
			? `${from}/config/bus.ts is missing: the server and the worker meet in Redis.`
			: `No server base folder at ${from}: fix SERVER_BEE in scripts/sync-bee.mjs.`
	);
	process.exit(1);
}

for (const entry of fs.existsSync(to) ? fs.readdirSync(to) : []) {
	if (!OWN.includes(entry)) fs.rmSync(path.join(to, entry), { recursive: true });
}
fs.cpSync(from, to, {
	recursive: true,
	filter(source) {
		const rel = path.relative(from, source).split(path.sep).join('/');
		const [top, ...rest] = rel.split('/');
		if (OWN.includes(top) || SERVER_ONLY.includes(top)) return false;
		if (top === 'plugins' && SKIP_PLUGINS.includes(rest.join('/'))) return false;
		return !/(^|\/)(\.DS_Store|controller\.ts|[^/]+\.test\.ts)$/.test(rel);
	}
});
console.log(`Synced src/bee from ${SERVER_BEE}`);
