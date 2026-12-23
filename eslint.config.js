import { createConfig } from '@proangular/eslint-config';
import { defineConfig } from 'eslint/config';

export default defineConfig(createConfig({ prefix: 'pro' }), {
  name: 'pro-table/library',
  files: ['src/app/public/**/*.ts'],
  ignores: ['**/*.spec.ts'],
  rules: {
    // Forbid path aliases in the library, which the package build would leave in the published package.
    // @see https://typescript-eslint.io/rules/no-restricted-imports
    '@typescript-eslint/no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            regex: '^src/',
            message: 'The package cannot resolve src/. Import with ./ here.',
          },
        ],
      },
    ],
  },
});
