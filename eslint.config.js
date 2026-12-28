import js from '@eslint/js';
import globals from 'globals';

const rules = {
  curly: ['error', 'multi-line'],
  eqeqeq: 'error',
  'no-implicit-globals': 'off',
  'no-shadow': 'error',
  'no-var': 'error',
  'object-shorthand': 'error',
  'prefer-const': 'error',
  'prefer-template': 'error',
};

export default [
  { ignores: ['site/assets/deck.js'] }, // erzeugt aus data/cards.tsv
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
  js.configs.recommended,
  { files: ['site/assets/*.js'], languageOptions: { sourceType: 'script', globals: globals.browser }, rules },
  // Browsertests führen Teile ihres Codes in der Seite aus und brauchen deshalb beide Umgebungen.
  { files: ['*.js', 'tests/**/*.js'], languageOptions: { sourceType: 'module', globals: { ...globals.node, ...globals.browser } }, rules },
];
