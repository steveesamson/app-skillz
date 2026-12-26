import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import ts from 'typescript-eslint';

export default defineConfig(
	globalIgnores(['dist', 'src/bee/*', '!src/bee/jobs', '!src/bee/crons']),
	js.configs.recommended,
	ts.configs.recommended,
	prettier,
	{ rules: { 'no-undef': 'off' } }
);
