// @ts-check
const eslint = require("@eslint/js");
const { defineConfig, globalIgnores } = require("eslint/config");
const tseslint = require("typescript-eslint");
const angular = require("angular-eslint");

module.exports = defineConfig([
  // Clients d'API générés par openapi-generator (npm run openAPIGenerator, openAPIGenerator:archive) :
  // jamais modifiés à la main.
  globalIgnores([
    "src/app/apis/litopia-api/**",
    "src/app/apis/archive-api/**",
    "dist/**",
    ".angular/**",
  ]),
  {
    files: ["**/*.ts"],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      "@angular-eslint/directive-selector": [
        "error",
        {
          type: "attribute",
          prefix: "app",
          style: "camelCase",
        },
      ],
      "@angular-eslint/component-selector": [
        "error",
        {
          type: "element",
          prefix: "app",
          style: "kebab-case",
        },
      ],
      // L'application démarre encore sur AppModule (bootstrapModule) : passer tous les
      // composants en standalone est une migration à part, pas un correctif de lint.
      "@angular-eslint/prefer-standalone": "off",
      // L'injection par constructeur reste prise en charge ; passer à inject() touche tous
      // les composants et services et se fera avec la migration standalone.
      "@angular-eslint/prefer-inject": "off",
    },
  },
  {
    files: ["**/*.html"],
    extends: [
      angular.configs.templateRecommended,
      angular.configs.templateAccessibility,
    ],
    rules: {},
  },
]);
