const { resolveParallelWorkers } = require('./BDD/utils/browserManager');

const baseConfig = {
  paths: ['BDD/features/**/*.feature'],
  require: ['BDD/Hooks/**/*.js', 'BDD/StepDefinitions/**/*.js'],
  parallel: resolveParallelWorkers(3),
  format: [
    'progress',
    'html:reports/cucumber-report.html',
    'json:reports/cucumber-report.json',
  ],
  formatOptions: {
    snippetInterface: 'async-await',
  },
};

module.exports = {
  default: baseConfig,

  chromium: { ...baseConfig, worldParameters: { browser: 'chromium' } },
  firefox: { ...baseConfig, worldParameters: { browser: 'firefox' } },
  webkit: { ...baseConfig, worldParameters: { browser: 'webkit' } },

  positive: { ...baseConfig, tags: '@Positive' },
  negative: { ...baseConfig, tags: '@Negative' },
  static: { ...baseConfig, tags: '@Static' },
  datadriven: { ...baseConfig, tags: '@DataDrivenJSON or @DataDrivenCSV' },
  parameterized: { ...baseConfig, tags: '@Parameterized' },
};
