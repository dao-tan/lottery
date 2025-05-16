module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel'
    ],
    plugins: [
      [
        "module-resolver",
        {
          alias: {
            "@unitools/image": "@unitools/image-expo",
            "@unitools/router": "@unitools/router-expo",
            "@unitools/link": "@unitools/link-expo",
             '@': './',
          '@common-ui': './src/components/ui/index.ts',
            '@/assets': './assets',
          "tailwind.config": "./tailwind.config.js"
          },
        },
      ],
      "react-native-reanimated/plugin",
    ],
  };
};