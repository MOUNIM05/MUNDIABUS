const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
module.exports = defineConfig([expoConfig, { ignores: ['.expo/**', 'dist/**', 'dist-android/**', 'web-build/**', 'android-build/**', 'coverage/**', 'test-results/**', 'playwright-report/**'] }]);
