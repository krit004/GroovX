module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          alias: {
            '@': './src'
          }
        }
      ]
    ],
    // Explicitly disable React Compiler
    assumptions: {
      noDocumentAll: true
    },
    env: {
      production: {
        plugins: ['transform-remove-console']
      }
    }
  };
};