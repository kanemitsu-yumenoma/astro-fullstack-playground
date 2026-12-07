import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';

export default [
  {
    ignores: ['dist/**', '.astro/**', 'node_modules/**', 'drizzle/**'],
  },

  js.configs.recommended,

  ...tseslint.configs.recommended,

  ...astro.configs.recommended,
  
  {
    files: [
      'src/lib/server/**/*.{js,ts}',
      'src/actions/**/*.{js,ts}',
      'src/middleware.ts',
      'drizzle.config.ts',
      'astro.config.mjs',
    ],
    languageOptions: {
      globals: globals.node,
    },
  },
];
