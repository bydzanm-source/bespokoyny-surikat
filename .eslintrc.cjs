module.exports = {
  env: {
    browser: true,
    es2022: true,
    node: true,
  },
  extends: [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:react/recommended",
    "plugin:react/jsx-runtime",
    "plugin:react-hooks/recommended",
  ],
  parser: "@typescript-eslint/parser",
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: "module",
  },
  plugins: ["@typescript-eslint", "react", "react-hooks"],
  rules: {
    "react/prop-types": "off",
    "react/display-name": "off",
    "no-console": "warn",
    // Feature controllers retain a lexical session reference inside event callbacks.
    "@typescript-eslint/no-this-alias": [
      "error",
      { allowedNames: ["session"] },
    ],
    "@typescript-eslint/no-unused-vars": "warn",
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/explicit-module-boundary-types": "off",
  },
  overrides: [
    {
      files: ["src/app/session/GameSession.ts"],
      // All interface methods are bound from typed action maps by the constructor.
      rules: { "@typescript-eslint/no-unsafe-declaration-merging": "off" },
    },
    {
      files: [
        "src/features/moments/{moment-diary,practice-level-play,practice}.ts",
      ],
      // ES2022 supports these block-scoped declarations, checked by strict TypeScript.
      rules: { "no-inner-declarations": "off" },
    },
  ],
  settings: {
    react: {
      version: "18.3",
    },
  },
  ignorePatterns: ["node_modules/", "dist/"],
};
