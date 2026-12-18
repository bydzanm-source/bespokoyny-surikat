module.exports = {
  env: {
    browser: true,
    es2022: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended',
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
  },
  plugins: ['@typescript-eslint', 'react', 'react-hooks'],
  rules: {
    'react/prop-types': 'off',
    'react/display-name': 'off',
    'no-console': 'warn',
    '@typescript-eslint/no-unused-vars': 'warn',
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
  },
  settings: {
    react: {
      version: '18.3',
    },
  },
  ignorePatterns: ['node_modules/', 'dist/', 'build/', 'tests/e2e/', 'scripts/', 'src/rendering/scenes/cave-light.ts', 'src/rendering/scenes/cave-scene.ts', 'src/rendering/scenes/discoveries.ts', 'src/rendering/scenes/game.ts', 'src/rendering/effects/effects.ts'],
};
