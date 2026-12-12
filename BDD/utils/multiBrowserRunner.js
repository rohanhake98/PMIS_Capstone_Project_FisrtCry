const { spawn } = require('child_process');
const path = require('path');

const DEFAULT_BROWSERS = ['chromium', 'firefox', 'webkit'];

/**
 * Run Cucumber in parallel across multiple browsers (each browser gets its own report file).
 * Usage:
 *   node BDD/utils/multiBrowserRunner.js
 *   node BDD/utils/multiBrowserRunner.js --tags "@TC_LOC_01_01"
 */
function runBrowserSuite(browserName, extraArgs) {
  return new Promise((resolve) => {
    const cucumberCli = path.resolve(
      process.cwd(),
      'node_modules',
      '@cucumber',
      'cucumber',
      'bin',
      'cucumber.js'
    );
    const args = [
      cucumberCli,
      '--profile',
      browserName,
      '--format',
      `html:reports/cucumber-${browserName}.html`,
      '--format',
      `json:reports/cucumber-${browserName}.json`,
      ...extraArgs,
    ];

    console.log(`[MultiBrowser] Starting ${browserName}...`);
    const child = spawn(process.execPath, args, {
      cwd: process.cwd(),
      env: {
        ...process.env,
        BROWSER: browserName,
      },
      stdio: 'inherit',
    });

    child.on('close', (code) => {
      console.log(`[MultiBrowser] Finished ${browserName} with exit code ${code}`);
      resolve({ browserName, code });
    });
  });
}

(async () => {
  const extraArgs = process.argv.slice(2);
  const requested = process.env.BROWSERS
    ? process.env.BROWSERS.split(',')
        .map((b) => b.trim().toLowerCase())
        .filter(Boolean)
    : DEFAULT_BROWSERS;

  const results = await Promise.all(requested.map((browser) => runBrowserSuite(browser, extraArgs)));
  const failed = results.filter((r) => r.code !== 0);

  console.log('\n[MultiBrowser] Summary:');
  for (const r of results) {
    console.log(`  - ${r.browserName}: ${r.code === 0 ? 'PASSED' : `FAILED (exit ${r.code})`}`);
  }

  process.exit(failed.length > 0 ? 1 : 0);
})();
