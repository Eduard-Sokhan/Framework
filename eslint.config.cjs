const js = require('@eslint/js');
const globals = require('globals');

module.exports = [
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.node,
      },
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_|^options$' }],
      'no-restricted-globals': [
        'error',
        {
          name: 'process',
          message:
            'Avoid using process directly. Use the config object from @fastify/env or pass it as a parameter instead.',
        },
      ],
    },
  },
  {
    files: ['eslint.config.cjs', 'app.js', 'config.js', 'src/server.js'],
    rules: {
      'no-restricted-globals': 'off',
    },
  },
];
