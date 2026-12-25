import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';

const MAX_FUNCTION_LINES = 39; // functions stay under 40 lines
const MAX_COMPONENT_LINES = 149; // components stay under 150 lines, styles included

const svelteStores = { group: ['svelte/store'], message: 'Use Svelte 5 runes, not stores.' };
// Patterns work like in .gitignore: one that starts with # is a comment, so '#lib/ui/*' would guard nothing.
const UI_FOLDERS = ['ui', 'scan', 'editor', 'guides', 'home', 'photo'].map((folder) => `**/${folder}/**`);
const uiCode = {
	group: ['svelte', 'svelte/*', '$app/*', '**/*.svelte', ...UI_FOLDERS],
	message: 'This module stays free of UI code.'
};
const storageCode = {
	group: ['**/storage/**', 'idb', 'idb-*'],
	message: 'The scanner knows nothing about storage.'
};
const scannerCode = {
	group: ['**/ml/**', 'onnxruntime-web', 'onnxruntime-web/*'],
	message: 'Storage knows nothing about the scanner.'
};
const only = (...patterns) => ({ 'no-restricted-imports': ['error', { patterns }] });

export default ts.config(
	{ ignores: ['.svelte-kit/', 'build/', 'node_modules/', 'mockups/', 'test-results/', 'playwright-report/'] },
	js.configs.recommended,
	...ts.configs.strict,
	...svelte.configs.recommended,
	{
		languageOptions: { globals: { ...globals.browser, ...globals.node } },
		rules: {
			'no-undef': 'off',
			'max-lines-per-function': [
				'error',
				{ max: MAX_FUNCTION_LINES, skipBlankLines: true, skipComments: true }
			],
			'no-magic-numbers': 'off',
			'@typescript-eslint/no-magic-numbers': [
				'error',
				{
					ignore: [-1, 0, 1, 2],
					ignoreArrayIndexes: true,
					ignoreDefaultValues: true,
					ignoreEnums: true,
					ignoreReadonlyClassProperties: true,
					ignoreTypeIndexes: true,
					ignoreNumericLiteralTypes: true
				}
			],
			...only(svelteStores)
		}
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts'],
		languageOptions: { parserOptions: { parser: ts.parser } }
	},
	{
		files: ['**/*.svelte'],
		rules: {
			'max-lines': ['error', { max: MAX_COMPONENT_LINES }],
			'svelte/no-navigation-without-resolve': 'off'
		}
	},
	{
		files: ['src/lib/ml/**'],
		rules: {
			...only(svelteStores, uiCode, storageCode),
			'no-restricted-globals': ['error', 'indexedDB', 'localStorage', 'sessionStorage', 'document', 'window']
		}
	},
	{ files: ['src/lib/storage/**'], rules: only(svelteStores, uiCode, scannerCode) },
	{
		files: ['**/*.test.ts', 'tests/**', 'src/lib/data/**', '*.config.{js,ts}'],
		rules: { '@typescript-eslint/no-magic-numbers': 'off', 'max-lines-per-function': 'off' }
	}
);
