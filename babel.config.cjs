module.exports = (api) => {
  const isTest = api.env('test');
  return {
    presets: [['@babel/preset-env', { targets: { chrome: '110' } }], ['@babel/preset-react', { runtime: 'automatic' }]],
    plugins: isTest ? [['istanbul', { exclude: ['test/**', '**/*.spec.*'] }]] : [],
  };
};
