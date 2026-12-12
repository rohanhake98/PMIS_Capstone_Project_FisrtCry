const fs = require('fs');
const os = require('os');
const path = require('path');
const { chromium, firefox, webkit } = require('@playwright/test');

const BROWSER_ENGINES = {
  chromium,
  firefox,
  webkit,
};

const TEMP_VIDEO_DIR = path.join(os.tmpdir(), 'firstcry-cucumber-videos');

const DEFAULT_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

/**
 * Resolve which browser engine to use for the current scenario/worker.
 * Priority: BROWSER env var -> BROWSERS list (round-robin by worker) -> worldParameters.browser -> 'chromium'.
 * @param {object} [worldParameters={}]
 * @returns {'chromium' | 'firefox' | 'webkit'}
 */
function resolveBrowserName(worldParameters = {}) {
  const envBrowser = process.env.BROWSER ? process.env.BROWSER.trim().toLowerCase() : '';
  if (envBrowser) {
    if (!BROWSER_ENGINES[envBrowser]) {
      throw new Error(`Unsupported BROWSER "${envBrowser}". Use chromium, firefox, or webkit.`);
    }
    return envBrowser;
  }

  if (process.env.BROWSERS) {
    const list = process.env.BROWSERS.split(',')
      .map((b) => b.trim().toLowerCase())
      .filter(Boolean);
    if (list.length > 0) {
      const workerIdx = Number(process.env.CUCUMBER_WORKER_ID || process.pid) % list.length;
      const chosen = list[workerIdx];
      if (!BROWSER_ENGINES[chosen]) {
        throw new Error(`Unsupported browser "${chosen}" in BROWSERS. Use chromium, firefox, or webkit.`);
      }
      return chosen;
    }
  }

  const paramBrowser = worldParameters.browser
    ? String(worldParameters.browser).trim().toLowerCase()
    : 'chromium';
  if (!BROWSER_ENGINES[paramBrowser]) {
    throw new Error(`Unsupported worldParameters.browser "${paramBrowser}".`);
  }
  return paramBrowser;
}

/**
 * Resolve worker count for parallel Cucumber execution.
 * @param {number} [fallback=3]
 * @returns {number}
 */
function resolveParallelWorkers(fallback = 3) {
  const parsed = Number(process.env.PARALLEL);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

/**
 * Launch a Playwright browser, context (with video recording), and page.
 * @param {object} [worldParameters={}]
 * @returns {Promise<{ browserName: string, browser: import('@playwright/test').Browser, context: import('@playwright/test').BrowserContext, page: import('@playwright/test').Page }>}
 */
async function launchBrowserSession(worldParameters = {}) {
  fs.mkdirSync(TEMP_VIDEO_DIR, { recursive: true });

  const browserName = resolveBrowserName(worldParameters);
  const browserType = BROWSER_ENGINES[browserName];
  const headless = process.env.HEADLESS !== 'false';
  const slowMo = Number(process.env.SLOW_MO) || 0;

  const browser = await browserType.launch({ headless, slowMo });
  const context = await browser.newContext({
    userAgent: DEFAULT_USER_AGENT,
    viewport: { width: 1280, height: 720 },
    recordVideo: {
      dir: TEMP_VIDEO_DIR,
      size: { width: 1280, height: 720 },
    },
  });
  const page = await context.newPage();

  return { browserName, browser, context, page };
}

/**
 * Gracefully close page, context, and browser instances.
 * @param {{ page?: import('@playwright/test').Page | null, context?: import('@playwright/test').BrowserContext | null, browser?: import('@playwright/test').Browser | null }} session
 */
async function closeBrowserSession(session) {
  if (session.page) {
    await session.page.close().catch(() => {});
  }
  if (session.context) {
    await session.context.close().catch(() => {});
  }
  if (session.browser) {
    await session.browser.close().catch(() => {});
  }
}

module.exports = {
  BROWSER_ENGINES,
  resolveBrowserName,
  resolveParallelWorkers,
  launchBrowserSession,
  closeBrowserSession,
};
