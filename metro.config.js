const path = require("path");
const { withNativeWind } = require("nativewind/metro");
const { getSentryExpoConfig } = require("@sentry/react-native/metro");

const projectRoot = __dirname;
const config = getSentryExpoConfig(projectRoot, {
  isCSSEnabled: true,
});

config.resolver.nodeModulesPaths = [path.resolve(projectRoot, "node_modules")];

// Thêm alias cho các module Node.js, bao gồm assert
config.resolver.extraNodeModules = {
  crypto: require.resolve("react-native-crypto"),
  stream: require.resolve("stream-browserify"),
  zlib: require.resolve("browserify-zlib"),
  url: require.resolve("url"),
  http: require.resolve("http-browserify"),
  https: require.resolve("https-browserify"),
  events: require.resolve("events"),
  assert: require.resolve("assert"), // Thêm assert polyfill
  util: require.resolve("util"),
  process: require.resolve("process"),
  buffer: require.resolve("buffer"),
};

module.exports = withNativeWind(config, { input: "./global.css" });
