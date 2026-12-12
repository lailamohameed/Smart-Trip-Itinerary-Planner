import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import a11y from 'eslint-plugin-jsx-a11y';
export default [
  { ignores: ['dist/**', 'public/mockServiceWorker.js', 'node_modules/**'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node }, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { react, 'jsx-a11y': a11y },
    settings: { react: { version: 'detect' } },
    rules: {
      ...react.configs.recommended.rules,
      ...react.configs['jsx-runtime'].rules,
      ...a11y.configs.recommended.rules,
      'react/prop-types': 'off',
      'no-unused-vars': 'error',
      'react/jsx-uses-vars': 'error'
    }
  }
];
