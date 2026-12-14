// Keeps the family microservice out of the Expo bundle: it is a separate
// package with its own node_modules and must never be resolved by Metro.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const current = config.resolver.blockList;
const existing = Array.isArray(current) ? current : current ? [current] : [];
config.resolver.blockList = [...existing, /family-service[\\/].*/];

module.exports = config;
