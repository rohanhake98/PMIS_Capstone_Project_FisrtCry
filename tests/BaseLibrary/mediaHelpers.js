const fs = require('fs');
const path = require('path');

const SCREENSHOT_DIR = path.resolve(process.cwd(), 'test-results', 'screenshots');
const VIDEO_DIR = path.resolve(process.cwd(), 'test-results', 'videos');

/**
 * Ensure the root screenshots and videos directories exist.
 */
function ensureMediaDirs() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  fs.mkdirSync(VIDEO_DIR, { recursive: true });
}

/**
 * Build a safe, collision-free artifact filename base from test status and title.
 * @param {string} status
 * @param {string} label
 * @returns {string}
 */
function buildArtifactBaseName(status, label) {
  const safeStatus = String(status || 'UNKNOWN')
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '_');
  const safeLabel = String(label || 'test')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);
  const stamp = `${Date.now()}_${process.pid}_${Math.random().toString(36).slice(2, 6)}`;
  return `${safeStatus}_${safeLabel}_${stamp}`;
}

module.exports = {
  SCREENSHOT_DIR,
  VIDEO_DIR,
  ensureMediaDirs,
  buildArtifactBaseName,
};
