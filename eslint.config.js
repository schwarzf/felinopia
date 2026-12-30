import js from '@eslint/js';
import globals from 'globals';

const rules = {
  curly: ['error', 'multi-line'],
  eqeqeq: 'error',
  'no-shadow': 'error',
  'no-var': 'error',
  'object-shorthand': 'error',
  'prefer-const': 'error',
  'prefer-template': 'error',
  complexity: ['error', 12],
  'max-depth': ['error', 3],
  'no-useless-return': 'error',
  'no-else-return': 'error',
};

export default [
  { ignores: ['site/assets/deck-*.js', 'site/assets/labels-*.js'] }, // erzeugt aus data/ und tools/texts/
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
  js.configs.recommended,
  // Skripte teilen sich nur, was sie ausdrücklich an window hängen.
  { files: ['site/assets/*.js'], languageOptions: { sourceType: 'script', globals: globals.browser }, rules: { ...rules, 'no-implicit-globals': ['error', { lexicalBindings: true }] } },
  // Browsertests führen Teile ihres Codes in der Seite aus und brauchen deshalb beide Umgebungen.
  { files: ['*.js', 'tests/**/*.js', 'tools/*.js'], languageOptions: { sourceType: 'module', globals: { ...globals.node, ...globals.browser } }, rules },
];
