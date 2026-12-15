// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // family-service is its own package; .verify holds plain Node scripts
    ignores: ['dist/*', 'family-service/**', '.verify/**'],
  },
]);
