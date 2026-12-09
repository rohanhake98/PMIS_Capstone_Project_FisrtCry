const { expect } = require('@playwright/test');

/**
 * Shared Playwright wrapper providing common browser interactions and assertions.
 */
class BaseLibrary {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  /**
   * Navigate to the specified URL and return the main document response.
   * @param {string} url
   * @returns {Promise<import('@playwright/test').Response | null>}
   */
  async navigateTo(url) {
    try {
      return await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    } catch (err) {
      if (err && err.name === 'TimeoutError') {
        return await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      }
      throw err;
    }
  }

  /**
   * Click an element identified by a Playwright locator.
   * @param {import('@playwright/test').Locator} locator
   */
  async clickElement(locator) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    await locator.click();
  }

  /**
   * Fill text into an input element identified by a Playwright locator.
   * @param {import('@playwright/test').Locator} locator
   * @param {string} text
   */
  async fillText(locator, text) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    await locator.fill(text);
  }

  /**
   * Press a key on an element identified by a Playwright locator.
   * @param {import('@playwright/test').Locator} locator
   * @param {string} key
   */
  async pressKey(locator, key) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    await locator.press(key);
  }

  /**
   * Get trimmed text content from an element.
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<string>}
   */
  async getText(locator) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    const content = await locator.textContent();
    return content ? content.trim().replace(/\s+/g, ' ') : '';
  }

  /**
   * Get normalized visible innerText from an element.
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<string>}
   */
  async getInnerText(locator) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    const content = await locator.innerText();
    return content ? content.trim().replace(/\s+/g, ' ') : '';
  }

  /**
   * Get the current value of an input element.
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<string>}
   */
  async getInputValue(locator) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    return locator.inputValue();
  }

  /**
   * Check whether a visible element is enabled.
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<boolean>}
   */
  async isEnabled(locator) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    return locator.isEnabled();
  }

  /**
   * Get an attribute value from a visible element.
   * @param {import('@playwright/test').Locator} locator
   * @param {string} attributeName
   * @returns {Promise<string | null>}
   */
  async getAttribute(locator, attributeName) {
    await locator.waitFor({ state: 'visible', timeout: 15000 });
    return locator.getAttribute(attributeName);
  }

  /**
   * Get trimmed text content if an element exists, or empty string if absent.
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<string>}
   */
  async getOptionalText(locator) {
    if ((await locator.count()) === 0) {
      return '';
    }
    const content = await locator.first().textContent();
    return content ? content.trim().replace(/\s+/g, ' ') : '';
  }

  /**
   * Return current page title.
   * @returns {Promise<string>}
   */
  async getTitle() {
    return this.page.title();
  }

  /**
   * Return current page URL.
   * @returns {string}
   */
  getCurrentUrl() {
    return this.page.url();
  }

  /**
   * Reload the current page and return the response.
   * @returns {Promise<import('@playwright/test').Response | null>}
   */
  async reloadPage() {
    return this.page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
  }

  /**
   * Check whether an element is currently visible.
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<boolean>}
   */
  async isVisible(locator) {
    return locator.isVisible();
  }

  /**
   * Wait until an element becomes visible.
   * @param {import('@playwright/test').Locator} locator
   * @param {number} [timeout=10000]
   */
  async waitForVisible(locator, timeout = 10000) {
    await locator.waitFor({ state: 'visible', timeout });
  }

  /**
   * Assert the page title contains the expected pattern or substring.
   * @param {string | RegExp} expectedTitle
   */
  async expectTitleToContain(expectedTitle) {
    await expect(this.page).toHaveTitle(expectedTitle);
  }

  /**
   * Assert that the given locator is visible on the page.
   * @param {import('@playwright/test').Locator} locator
   */
  async expectElementVisible(locator) {
    await expect(locator).toBeVisible();
  }
}

module.exports = BaseLibrary;
