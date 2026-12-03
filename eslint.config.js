import prettier from 'eslint-config-prettier';
import path from 'node:path';
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';

const gitignorePath = path.resolve(import.meta.dirname, '.gitignore');

export default defineConfig(
	includeIgnoreFile(gitignorePath),
	js.configs.recommended,
	ts.configs.recommendedTypeChecked,
	svelte.configs.recommended,
	prettier,
	svelte.configs.prettier,
	{
		languageOptions: {
			parserOptions: { projectService: true },
			globals: { ...globals.browser, ...globals.node }
		},
		rules: {
			// typescript-eslint strongly recommend that you do not use the no-undef lint rule on TypeScript projects.
			// see: https://typescript-eslint.io/troubleshooting/faqs/eslint/#i-get-errors-from-the-no-undef-rule-about-global-variables-not-being-defined-even-though-there-are-no-typescript-errors
			'no-undef': 'off'
		}
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parserOptions: {
				projectService: true,
				extraFileExtensions: ['.svelte'],
				parser: ts.parser
			}
		}
	},
	{
		// Security rules: the site never builds HTML from strings (see the spec, Security).
		rules: {
			'svelte/no-at-html-tags': 'error',
			'svelte/button-has-type': 'error',
			'no-eval': 'error',
			'no-implied-eval': 'error',
			'no-new-func': 'error',
			'no-restricted-properties': [
				'error',
				{ property: 'innerHTML', message: 'Do not build HTML from strings. Render text instead.' },
				{ property: 'outerHTML', message: 'Do not build HTML from strings. Render text instead.' },
				{
					property: 'insertAdjacentHTML',
					message: 'Do not build HTML from strings. Render text instead.'
				},
				{ property: 'setHTMLUnsafe', message: 'Do not build HTML from strings.' },
				{ object: 'document', property: 'write', message: 'document.write is not allowed.' },
				{ object: 'document', property: 'writeln', message: 'document.writeln is not allowed.' }
			]
		}
	},
	{
		// Node scripts and tests may use Node APIs and console output.
		files: ['scripts/**/*.{js,ts,mjs}', 'e2e/**/*.ts', '*.config.{js,ts}'],
		rules: { 'no-console': 'off' }
	}
);
