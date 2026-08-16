const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

config.resolver.blockList = [
  ...(config.resolver.blockList || []),
  /.*\/Library\/.*/,
  /.*\/\.expo\/.*/,
  /.*\/\.expo-home\/.*/,
  /.*\/\.gradle\/.*/
];

module.exports = config;
