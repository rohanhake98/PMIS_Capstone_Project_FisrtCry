const fs = require('fs');
const path = require('path');
const { expect } = require('@playwright/test');
const BaseLibrary = require('./BaseLibrary');

/**
 * Shared FirstCry store actions reused across category modules (Bath, Nursery, etc.).
 */
class FirstCryStoreActions extends BaseLibrary {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {object} pageObjects
   * @param {string} categoryUrl
   */
  constructor(page, pageObjects, categoryUrl) {
    super(page);
    this.pageObjects = pageObjects;
    this.categoryUrl = categoryUrl;
    this.lastStatus = null;
    this.assetErrors = [];
    this.keywordResults = [];
    this.cartDrawerWasOpened = false;
  }

  /**
   * Attach listeners to collect HTTP 4xx/5xx FirstCry errors and uncaught JS page errors.
   */
  startAssetErrorMonitoring() {
    this.assetErrors = [];
    this.apiErrors = [];
    this.pageErrors = [];
    this.page.on('pageerror', (err) => {
      const msg = err && err.message ? err.message : '';
      if (msg && msg !== 'undefined' && !msg.includes('akam-sw.js')) {
        this.pageErrors.push(msg);
      }
    });
    this.page.on('response', (res) => {
      if ((res.status() === 403 || res.status() >= 500) && res.url().includes('firstcry')) {
        this.assetErrors.push({ status: res.status(), url: res.url() });
      }
      if (res.status() >= 400 && res.url().includes('firstcry')) {
        this.apiErrors.push({ status: res.status(), url: res.url() });
      }
    });
  }

  /**
   * Open the category landing page.
   */
  async openCategoryPage() {
    const response = await this.navigateTo(this.categoryUrl);
    this.lastStatus = response ? response.status() : null;
    expect(this.lastStatus).toBe(200);
  }

  /**
   * Freshly load the category page while monitoring for 403/500 asset errors.
   */
  async freshLoadCategoryPage() {
    this.startAssetErrorMonitoring();
    await this.openCategoryPage();
    await this.page.waitForLoadState('networkidle').catch(() => {});
  }

  /**
   * Search a keyword via #search_box and Enter, capturing the post-redirect HTTP status.
   * @param {string} keyword
   */
  async searchViaHeader(keyword) {
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    const startUrl = this.getCurrentUrl();
    const responsePromise = this.page
      .waitForResponse(
        (res) =>
          res.request().isNavigationRequest() &&
          !(res.status() >= 300 && res.status() < 400),
        { timeout: 20000 }
      )
      .catch(() => null);

    await this.fillText(this.pageObjects.searchBox, keyword);
    await this.pressKey(this.pageObjects.searchBox, 'Enter');

    await this.page.waitForTimeout(1000);
    if (this.getCurrentUrl() === startUrl) {
      await this.clickElement(this.pageObjects.searchIcon);
    }

    const response = await responsePromise;
    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
    await this.pageObjects.productCards.first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
    this.lastStatus = response ? response.status() : null;
  }

  /**
   * Verify search returned HTTP 200, updated URL, matched title substring, and showed product cards.
   * @param {string} expectedTitlePart
   */
  async verifySearchResults(expectedTitlePart) {
    expect(this.lastStatus).toBe(200);
    const currentUrl = this.getCurrentUrl().toLowerCase();
    expect(currentUrl).not.toBe(this.categoryUrl.toLowerCase());
    expect(currentUrl).toMatch(/q=|search|cetaphil|baby-furniture|crib/);

    const title = await this.getTitle();
    expect(title).toContain(expectedTitlePart);

    const cardCount = await this.pageObjects.productCards.count();
    expect(cardCount).toBeGreaterThan(0);
  }

  /**
   * Verify garbage search returns HTTP 200 with fallback results/message and usable search box.
   */
  async verifyFallbackSearchResults() {
    expect(this.lastStatus).toBe(200);
    const bodyText = await this.getOptionalText(this.pageObjects.body);
    const cardCount = await this.pageObjects.productCards.count();
    expect(bodyText.includes('Did you mean') || cardCount > 0).toBeTruthy();
    expect(await this.isVisible(this.pageObjects.searchBox)).toBeTruthy();
    expect(await this.isEnabled(this.pageObjects.searchBox)).toBeTruthy();
  }

  /**
   * Focus #search_box, clear it completely, and click the search icon.
   */
  async submitEmptySearchViaIcon() {
    await this.pageObjects.searchBox.click();
    await this.fillText(this.pageObjects.searchBox, '');
    await this.clickElement(this.pageObjects.searchIcon);
    await this.page.waitForTimeout(800);
  }

  /**
   * Verify URL did not change and the expected validation text is shown.
   * @param {string} expectedValidationPart
   */
  async verifyEmptySearchBlocked(expectedValidationPart) {
    expect(this.getCurrentUrl()).toBe(this.categoryUrl);
    const boxValue = await this.getInputValue(this.pageObjects.searchBox);
    const errorText = await this.getOptionalText(this.pageObjects.searchError);
    expect(
      boxValue.includes(expectedValidationPart) || errorText.includes(expectedValidationPart),
      `Expected validation text "${expectedValidationPart}", got input="${boxValue}", error="${errorText}"`
    ).toBeTruthy();
  }

  /**
   * Read the numeric count shown in the header cart badge.
   * @returns {Promise<string>}
   */
  async getCartBadgeCount() {
    const text = await this.getInnerText(this.pageObjects.cartLink);
    const match = text.match(/\d+/);
    return match ? match[0] : '';
  }

  /**
   * Add `targetCount` distinct products to the cart while tracking drawer state.
   * @param {number} targetCount
   */
  async addProductsToCart(targetCount) {
    this.cartDrawerWasOpened = false;
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    await this.page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
    await this.page
      .waitForFunction(() => typeof window.AddToCart === 'function', { timeout: 15000 })
      .catch(() => {});

    const uniqueIds = await this.page.evaluate(() => {
      const seen = new Set();
      return Array.from(document.querySelectorAll('.ga_bn_btn_addcart'))
        .map((el) => el.id)
        .filter((id) => id && !seen.has(id) && seen.add(id));
    });

    expect(uniqueIds.length).toBeGreaterThanOrEqual(targetCount);

    for (const id of uniqueIds) {
      const currentTotal = parseInt((await this.getCartBadgeCount()) || '0', 10);
      if (currentTotal >= targetCount) {
        break;
      }

      const prevCount = String(currentTotal);
      const btn = this.page.locator(`.ga_bn_btn_addcart[id="${id}"]`).first();

      const cartApiPromise = this.page
        .waitForResponse((res) => res.url().includes('ShoppingCart.svc'), { timeout: 8000 })
        .catch(() => null);

      await btn.evaluate((el) => el.click());
      await cartApiPromise;

      const changed = await expect
        .poll(async () => await this.getCartBadgeCount(), { timeout: 5000 })
        .not.toBe(prevCount)
        .then(() => true)
        .catch(() => false);

      if (!changed) {
        await btn.evaluate((el) => el.click());
        await this.page.waitForTimeout(1000);
      }

      if (await this.pageObjects.cartDrawer.isVisible().catch(() => false)) {
        this.cartDrawerWasOpened = true;
      }
    }

    await expect
      .poll(async () => await this.getCartBadgeCount(), { timeout: 15000 })
      .toBe(String(targetCount));
  }

  /**
   * Verify cart badge equals the expected count and the cart drawer never auto-opened.
   * @param {string} expectedBadgeCount
   */
  async verifyCartBoundary(expectedBadgeCount) {
    const actualCount = await this.getCartBadgeCount();
    expect(actualCount).toBe(expectedBadgeCount);
    expect(this.cartDrawerWasOpened).toBe(false);
    expect(await this.pageObjects.cartDrawer.isVisible().catch(() => false)).toBe(false);
  }

  /**
   * Verify category landing page title, H1, initial product grid, and zero 403/500 asset errors.
   * @param {string} expectedWord
   */
  async verifyCategoryLandingIdentity(expectedWord) {
    const title = await this.getTitle();
    expect(title).toContain(expectedWord);

    const h1Text = await this.getText(this.pageObjects.pageHeading);
    expect(h1Text.length).toBeGreaterThan(0);
    expect(h1Text).toContain(expectedWord);

    const cardCount = await this.pageObjects.productCards.count();
    expect(cardCount).toBeGreaterThan(0);
    expect(this.assetErrors).toEqual([]);
  }

  /**
   * Navigate a sub-topic search route and monitor 403 errors.
   * @param {string} topic
   */
  async openSubTopicRoute(topic) {
    this.startAssetErrorMonitoring();
    const url = `https://www.firstcry.com/search?q=${encodeURIComponent(topic)}`;
    const response = await this.navigateTo(url);
    this.lastStatus = response ? response.status() : null;
    await this.pageObjects.productCards.first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  }

  /**
   * Verify sub-topic returned HTTP 200, zero 403 errors, >= 1 product card, and topic match.
   * @param {string} topic
   */
  async verifySubTopicLoaded(topic) {
    expect(this.lastStatus).toBe(200);
    const forbiddenErrors = this.assetErrors.filter((e) => e.status === 403);
    expect(forbiddenErrors).toEqual([]);

    const cardCount = await this.pageObjects.productCards.count();
    expect(cardCount).toBeGreaterThanOrEqual(1);

    const title = (await this.getTitle()).toLowerCase();
    const h1 = (await this.getOptionalText(this.pageObjects.pageHeading)).toLowerCase();
    const url = this.getCurrentUrl().toLowerCase();
    const normalizedTopic = topic.toLowerCase();
    expect(
      title.includes(normalizedTopic) ||
        h1.includes(normalizedTopic) ||
        url.includes(normalizedTopic),
      `Expected topic "${topic}" in title ("${title}"), h1 ("${h1}"), or url ("${url}")`
    ).toBeTruthy();
  }

  /**
   * Search a single keyword via URL and return status, URL, heading, card count, and fallback flags.
   * @param {string} keyword
   */
  async executeKeywordSearch(keyword) {
    const url = `https://www.firstcry.com/search?q=${encodeURIComponent(keyword)}`;
    const response = await this.navigateTo(url);
    const status = response ? response.status() : null;
    await this.pageObjects.productCards.first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
    const cardCount = await this.pageObjects.productCards.count();
    const bodyText = await this.getOptionalText(this.pageObjects.body);
    const headingText = await this.getOptionalText(this.pageObjects.pageHeading);
    const currentUrl = this.getCurrentUrl().toLowerCase();
    return {
      keyword,
      status,
      currentUrl,
      headingText: headingText.toLowerCase(),
      cardCount,
      hasDidYouMean: bodyText.includes('Did you mean'),
      hasQueryReflection:
        currentUrl.includes(encodeURIComponent(keyword).toLowerCase()) ||
        currentUrl.includes(keyword.toLowerCase()) ||
        headingText.toLowerCase().includes(keyword.toLowerCase()),
    };
  }

  /**
   * Load JSON keyword array and search every keyword.
   * @param {string} relativePath
   */
  async searchKeywordsFromJson(relativePath) {
    const fullPath = path.resolve(process.cwd(), relativePath);
    const keywords = JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
    this.keywordResults = [];
    for (const keyword of keywords) {
      this.keywordResults.push(await this.executeKeywordSearch(keyword));
    }
  }

  /**
   * Assert every JSON keyword returned HTTP 200 and result count > 0.
   */
  verifyJsonKeywordResults() {
    expect(this.keywordResults.length).toBeGreaterThan(0);
    for (const res of this.keywordResults) {
      expect(res.status, `Expected HTTP 200 for "${res.keyword}"`).toBe(200);
      expect(res.cardCount, `Expected > 0 results for "${res.keyword}"`).toBeGreaterThan(0);
    }
  }

  /**
   * Load CSV rows (keyword,expect_results) and search every keyword.
   * @param {string} relativePath
   */
  async searchKeywordsFromCsv(relativePath) {
    const fullPath = path.resolve(process.cwd(), relativePath);
    const lines = fs
      .readFileSync(fullPath, 'utf-8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const [, ...rows] = lines;
    this.keywordResults = [];
    for (const line of rows) {
      const [keyword, expectResults] = line.split(',').map((s) => s.trim());
      const result = await this.executeKeywordSearch(keyword);
      this.keywordResults.push({ ...result, expectResults: expectResults.toLowerCase() });
    }
  }

  /**
   * Assert CSV keyword expectations: yes -> cards > 0; no -> HTTP 200, query reflection/fallback, and cards > 0.
   */
  verifyCsvKeywordResults() {
    expect(this.keywordResults.length).toBeGreaterThan(0);
    for (const res of this.keywordResults) {
      expect(res.status, `Expected HTTP 200 for "${res.keyword}"`).toBe(200);
      if (res.expectResults === 'yes') {
        expect(res.cardCount, `Expected > 0 cards for "${res.keyword}"`).toBeGreaterThan(0);
      } else {
        expect(
          res.hasDidYouMean || res.hasQueryReflection,
          `Expected fallback indicator or query reflection for "${res.keyword}" (${res.currentUrl})`
        ).toBeTruthy();
        expect(res.cardCount, `Expected fallback cards > 0 for "${res.keyword}"`).toBeGreaterThan(0);
      }
    }
  }
}

module.exports = FirstCryStoreActions;
