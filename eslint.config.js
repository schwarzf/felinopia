import { defineConfig, globalIgnores } from 'eslint/config';
import css from '@eslint/css';
import js from '@eslint/js';
import json from '@eslint/json';
import globals from 'globals';
import sonar from 'eslint-plugin-sonarjs';

export default defineConfig([
  globalIgnores(['site/', '.cache/', 'package-lock.json', 'data/previews.json', 'video/*/scenes.js']), // gebaut oder erzeugt
  { linterOptions: { reportUnusedDisableDirectives: 'error', reportUnusedInlineConfigs: 'error' } },
  {
    files: ['**/*.js'],
    extends: [js.configs.recommended, sonar.configs.recommended],
    languageOptions: { globals: globals.browser },
    rules: {
      complexity: ['error', 12],
      curly: ['error', 'multi-line'],
      eqeqeq: 'error',
      'max-depth': ['error', 3],
      'no-else-return': 'error',
      'no-shadow': 'error',
      'no-useless-return': 'error',
      'no-var': 'error',
      'object-shorthand': 'error',
      'prefer-const': 'error',
      'prefer-template': 'error',
      'sonarjs/no-nested-template-literals': 'off', // kurze Vorlagen in Vorlagen sind hier üblich
    },
  },
  // Skripte teilen sich nur, was sie ausdrücklich an window hängen.
  { files: ['src/assets/*.js'], languageOptions: { sourceType: 'script' }, rules: { 'no-implicit-globals': ['error', { lexicalBindings: true }] } },
  // Browsertests führen Teile ihres Codes in der Seite aus und brauchen deshalb beide Umgebungen.
  {
    files: ['*.js', 'tests/**/*.js', 'tools/*.js', 'video/*.js'],
    languageOptions: { globals: globals.node },
    rules: { 'sonarjs/code-eval': 'off', 'sonarjs/no-clear-text-protocols': 'off', 'sonarjs/no-os-command-from-path': 'off', 'sonarjs/assertions-in-tests': 'off' }, // Tests führen die eigenen Skripte aus und warten auf Zustände
  },
  { files: ['**/*.css'], plugins: { css }, language: 'css/css', extends: ['css/recommended'], rules: { 'css/use-baseline': ['error', { allowProperties: ['accent-color', 'resize'], allowPropertyValues: { 'text-wrap': ['balance'] } }] } },
  { files: ['**/*.json'], plugins: { json }, language: 'json/json', extends: ['json/recommended'] },
]);
