const BaseLibrary = require('../BaseLibrary/BaseLibrary');
const HomePage = require('../PageObjects/HomePage');

/**
 * Page Actions encapsulating user workflows on the Home page.
 */
class HomeActions extends BaseLibrary {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.homePage = new HomePage(page);
  }

  /**
   * Open the Home page URL.
   */
  async openHomePage() {
    await this.navigateTo(this.homePage.url);
  }

  /**
   * Verify that the Home page title contains the expected text.
   * @param {string} expectedText
   */
  async verifyTitleContains(expectedText) {
    const escaped = expectedText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    await this.expectTitleToContain(new RegExp(escaped));
  }

  /**
   * Click the "Get started" navigation link.
   */
  async clickGetStarted() {
    await this.clickElement(this.homePage.getStartedLink);
  }

  /**
   * Verify that the Installation heading is visible.
   */
  async verifyInstallationHeadingVisible() {
    await this.expectElementVisible(this.homePage.installationHeading);
  }
}

module.exports = HomeActions;
