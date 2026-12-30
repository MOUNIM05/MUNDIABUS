const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// Limiter les compilations simultanées sur les postes de démonstration.
config.maxWorkers = 2;
module.exports = config;
