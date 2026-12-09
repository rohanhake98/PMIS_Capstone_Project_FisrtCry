const { test } = require('@playwright/test');
const HomeActions = require('../PageActions/HomeActions');

test.describe('Home Page', () => {
  test('has title', async ({ page }) => {
    const homeActions = new HomeActions(page);
    await homeActions.openHomePage();
    await homeActions.verifyTitleContains('Playwright');
  });

  test('get started link', async ({ page }) => {
    const homeActions = new HomeActions(page);
    await homeActions.openHomePage();
    await homeActions.clickGetStarted();
    await homeActions.verifyInstallationHeadingVisible();
  });
});
