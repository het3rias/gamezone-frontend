process.env.CHROME_BIN = process.env.CHROME_BIN || '/usr/bin/google-chrome';
process.env.NODE_ENV = 'test';
process.env.BABEL_ENV = 'test';
const webpack = require('webpack');

module.exports = (config) => {
  config.set({
    basePath: '',
    frameworks: ['jasmine', 'webpack'],
    files: [{ pattern: 'test/index.js', watched: false }],
    preprocessors: { 'test/index.js': ['webpack', 'sourcemap'] },
    webpack: {
      mode: 'development',
      devtool: 'inline-source-map',
      module: {
        rules: [
          { test: /\.jsx?$/, exclude: /node_modules/, use: 'babel-loader' },
          { test: /\.css$/, use: ['style-loader', 'css-loader'] },
        ],
      },
      resolve: { extensions: ['.js', '.jsx'] },
      plugins: [new webpack.DefinePlugin({ __API_URL__: JSON.stringify('http://api.test/api/v1'), __GOOGLE_CLIENT_ID__: JSON.stringify('') })],
    },
    reporters: ['dots', 'coverage'],
    coverageReporter: {
      dir: 'coverage',
      reporters: [{ type: 'text-summary' }, { type: 'html', subdir: 'html' }, { type: 'json-summary', subdir: '.', file: 'resumen.json' }],
    },
    browsers: ['ChromeHeadlessNoSandbox'],
    customLaunchers: {
      ChromeHeadlessNoSandbox: { base: 'ChromeHeadless', flags: ['--no-sandbox', '--disable-gpu'] },
    },
    client: { jasmine: { random: false } },
    singleRun: true,
    browserNoActivityTimeout: 120000,
  });
};
