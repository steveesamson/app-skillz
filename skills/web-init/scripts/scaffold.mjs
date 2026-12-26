#!/usr/bin/env node
// Copies ../template into a target folder. Files named `dot.x` become `.x`, and __TOKENS__ are
// replaced. Files that `sv create` just wrote (GENERATED) are overwritten; if any other target file
// exists, nothing is written.
// Usage: node scaffold.mjs --dir <path> --name <package-name>
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const GENERATED = [
	'src/app.d.ts',
	'src/routes/+layout.svelte',
	'src/routes/+page.svelte',
	'src/routes/layout.css'
];

const { values } = parseArgs({
	options: {
		dir: { type: 'string', default: '.' },
		name: { type: 'string' },
		set: { type: 'string', multiple: true, default: [] }
	}
});
const dir = path.resolve(values.dir);
const name = values.name ?? path.basename(dir);
if (!/^[a-z0-9][a-z0-9._-]*$/.test(name)) {
	console.error(`"${name}" is not a usable package name; pass --name in lower-case kebab-case.`);
	process.exit(1);
}
const tokens = { APP_NAME: name, DB_NAME: name.replace(/[^a-z0-9]+/g, '_') };
for (const pair of values.set) {
	const at = pair.indexOf('=');
	tokens[pair.slice(0, at)] = pair.slice(at + 1);
}

const template = path.join(import.meta.dirname, '..', 'template');
const files = fs
	.readdirSync(template, { recursive: true, withFileTypes: true })
	.filter((entry) => entry.isFile() && entry.name !== '.DS_Store')
	.map((entry) => {
		const from = path.join(entry.parentPath, entry.name);
		const rel = path.relative(template, from);
		const to = path.join(path.dirname(rel), path.basename(rel).replace(/^dot\./, '.'));
		return { from, to };
	});

const taken = files.filter(
	({ to }) => !GENERATED.includes(to) && fs.existsSync(path.join(dir, to))
);
if (taken.length) {
	console.error(`Nothing written. ${dir} already has:\n${taken.map((f) => `  ${f.to}`).join('\n')}`);
	process.exit(1);
}

const missing = new Set();
const output = files.map(({ from, to }) => ({
	to,
	text: fs.readFileSync(from, 'utf8').replace(/__([A-Z][A-Z_]*[A-Z])__/g, (match, token) => {
		if (token in tokens) return tokens[token];
		missing.add(token);
		return match;
	})
}));
if (missing.size) {
	console.error(`Nothing written. Pass --set for: ${[...missing].join(', ')}`);
	process.exit(1);
}
for (const { to, text } of output) {
	const dest = path.join(dir, to);
	fs.mkdirSync(path.dirname(dest), { recursive: true });
	fs.writeFileSync(dest, text);
	console.log(`  ${to}`);
}
console.log(`${output.length} files written to ${dir}`);
