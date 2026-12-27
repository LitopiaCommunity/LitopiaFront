// @ts-check
const eslint = require("@eslint/js");
const { defineConfig, globalIgnores } = require("eslint/config");
const tseslint = require("typescript-eslint");
const angular = require("angular-eslint");

module.exports = defineConfig([
  // Client d'API généré par openapi-generator (npm run openAPIGenerator) : jamais modifié à la main.
  globalIgnores(["src/app/apis/litopia-api/**", "dist/**", ".angular/**"]),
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
      // Angular 22 détecte les changements en OnPush par défaut. La migration a marqué les
      // composants existants en Eager pour garder leur comportement ; les passer en OnPush
      // demande de revoir chacun d'eux (signaux, markForCheck), c'est un chantier à part.
      "@angular-eslint/prefer-on-push-component-change-detection": "off",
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
