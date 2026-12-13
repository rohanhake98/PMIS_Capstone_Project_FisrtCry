const fs = require('fs');
const path = require('path');
const {
  SCREENSHOT_DIR,
  VIDEO_DIR,
  ensureMediaDirs,
  buildArtifactBaseName,
} = require('./mediaHelpers');

/**
 * Playwright reporter that copies screenshots and videos for all tests (passed and failed)
 * into the root screenshots/ and videos/ folders.
 */
class MediaReporter {
  onBegin() {
    ensureMediaDirs();
  }

  onTestEnd(test, result) {
    ensureMediaDirs();
    const project = test.parent?.project()?.name || 'browser';
    const baseName = buildArtifactBaseName(result.status, `${project}_${test.title}`);

    let scIndex = 0;
    let vidIndex = 0;

    for (const attachment of result.attachments || []) {
      if (!attachment.path || !fs.existsSync(attachment.path)) {
        continue;
      }

      if (attachment.name === 'screenshot') {
        scIndex += 1;
        const suffix = scIndex > 1 ? `_${scIndex}` : '';
        fs.copyFileSync(attachment.path, path.join(SCREENSHOT_DIR, `${baseName}${suffix}.png`));
      } else if (attachment.name === 'video') {
        vidIndex += 1;
        const suffix = vidIndex > 1 ? `_${vidIndex}` : '';
        fs.copyFileSync(attachment.path, path.join(VIDEO_DIR, `${baseName}${suffix}.webm`));
      }
    }
  }
}

module.exports = MediaReporter;
