module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    plugins: [
      // Worklets plugin MUST be listed last (replaces the old reanimated/plugin for v4+).
      "react-native-worklets/plugin",
    ],
  };
};
