const { join } = require('path');

/**
 * @type {import("puppeteer").Configuration}
 */
module.exports = {
  // Cache downloaded browsers in project .cache/puppeteer
  cacheDirectory: join(__dirname, '.cache', 'puppeteer'),
};
