const fs = require('fs');
const path = require('path');
const { expect } = require('@playwright/test');
const FirstCryStoreActions = require('../BaseLibrary/FirstCryStoreActions');
const FirstCrySortPage = require('../PageObjects/FirstCrySortPage');

/**
 * Page Actions for FirstCry Sorting Accuracy Verification (TS_SORT_ORDER).
 */
class FirstCrySortActions extends FirstCryStoreActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    const sortPage = new FirstCrySortPage(page);
    super(page, sortPage, sortPage.bathUrl);
    this.sortPage = sortPage;
    this.jsonResults = [];
    this.csvResults = [];
  }

  /**
   * Open the Bath listing page and wait for product cards and JS handlers to settle.
   */
  async openBathListing() {
    this.startAssetErrorMonitoring();
    await this.openCategoryPage();
    await this.sortPage.productCards.first().waitFor({ state: 'visible', timeout: 15000 });
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    await this.page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  }

  /**
   * Navigate directly to the Bath listing URL with an invalid sort hash.
   */
  async openInvalidSortListing() {
    this.startAssetErrorMonitoring();
    const response = await this.navigateTo(this.sortPage.invalidSortUrl);
    this.lastStatus = response ? response.status() : null;
    await this.sortPage.productCards.first().waitFor({ state: 'visible', timeout: 15000 });
  }

  /**
   * Verify invalid sort hash still returns HTTP 200, zero 403/500 errors, and renders products.
   */
  async verifyInvalidSortFallback() {
    expect(this.lastStatus).toBe(200);
    const serverErrors = this.assetErrors.filter((e) => e.status === 403 || e.status >= 500);
    expect(serverErrors).toEqual([]);
    expect(await this.sortPage.productCards.count()).toBeGreaterThan(0);
  }

  /**
   * Open the Sort by dropdown and wait for options to become visible.
   */
  async openSortDropdown() {
    await this.sortPage.sortDropdown.scrollIntoViewIfNeeded();
    await this.clickElement(this.sortPage.sortDropdown);
    await this.sortPage.sortVisibleOptions.first().waitFor({ state: 'visible', timeout: 10000 });
  }

  /**
   * Click a single sort menu option and wait for the sort label and product grid to update.
   * @param {import('@playwright/test').Locator} optionLocator
   * @param {string} expectedActiveLabel
   */
  async clickSortOptionAndSettle(optionLocator, expectedActiveLabel) {
    for (let attempt = 0; attempt < 3; attempt++) {
      if (!(await optionLocator.isVisible().catch(() => false))) {
        await this.openSortDropdown();
      }

      const sortApiPromise = this.page
        .waitForResponse((res) => res.url().includes('SearchResult.svc'), {
          timeout: 10000,
        })
        .catch(() => null);

      await optionLocator.click();
      await sortApiPromise;

      const currentLabel = await this.getText(this.sortPage.sortSelectedLabel).catch(() => '');
      if (currentLabel === expectedActiveLabel) {
        await this.page.waitForTimeout(400);
        return;
      }
      await this.page.waitForTimeout(500);
    }

    await expect
      .poll(async () => await this.getText(this.sortPage.sortSelectedLabel), { timeout: 15000 })
      .toBe(expectedActiveLabel);
    await this.page.waitForTimeout(400);
  }

  /**
   * Select any sort option by label, handling the Price dynamic Low/High toggle.
   * @param {string} sortLabel
   */
  async selectSortOption(sortLabel) {
    const currentLabel = await this.getText(this.sortPage.sortSelectedLabel);
    if (currentLabel === sortLabel) {
      return;
    }

    if (sortLabel === 'Price: Low To High' || sortLabel === 'Price: High To Low') {
      await this.openSortDropdown();
      const priceOptionText = await this.getText(this.sortPage.sortPriceOption);

      if (sortLabel === 'Price: Low To High') {
        if (priceOptionText === 'Price' || priceOptionText === 'Price: Low To High') {
          await this.clickSortOptionAndSettle(this.sortPage.sortPriceOption, 'Price: Low To High');
        } else {
          // Currently Low->High is not active yet or toggle is reversed; click twice if needed
          await this.clickSortOptionAndSettle(this.sortPage.sortPriceOption, 'Price: High To Low');
          await this.openSortDropdown();
          await this.clickSortOptionAndSettle(this.sortPage.sortPriceOption, 'Price: Low To High');
        }
      } else {
        if (priceOptionText === 'Price: High To Low') {
          await this.clickSortOptionAndSettle(this.sortPage.sortPriceOption, 'Price: High To Low');
        } else {
          await this.clickSortOptionAndSettle(this.sortPage.sortPriceOption, 'Price: Low To High');
          await this.openSortDropdown();
          await this.clickSortOptionAndSettle(this.sortPage.sortPriceOption, 'Price: High To Low');
        }
      }
      return;
    }

    await this.openSortDropdown();
    const targetOption = this.sortPage.sortVisibleOptions.filter({ hasText: sortLabel }).first();
    await this.clickSortOptionAndSettle(targetOption, sortLabel);
  }

  /**
   * Extract numeric values (sale price or discount %) from the top N product cards.
   * @param {'price' | 'discount'} metric
   * @param {number} [limit=5]
   * @returns {Promise<number[]>}
   */
  async getTopNumericMetrics(metric, limit = 5) {
    const locator = metric === 'discount' ? this.sortPage.discountLabels : this.sortPage.salePrices;
    await locator.first().waitFor({ state: 'visible', timeout: 15000 });
    const rawTexts = (await locator.allInnerTexts()).slice(0, limit);
    return rawTexts
      .map((txt) => parseFloat(txt.replace(/[^\d.]/g, '')))
      .filter((num) => !Number.isNaN(num));
  }

  /**
   * Assert numeric values follow ascending or descending order.
   * @param {number[]} values
   * @param {'asc' | 'desc'} order
   * @param {string} [contextLabel='']
   */
  assertOrdered(values, order, contextLabel = '') {
    expect(values.length, `Expected at least 2 numeric values ${contextLabel}`).toBeGreaterThanOrEqual(2);
    const sorted = [...values].sort((a, b) => (order === 'asc' ? a - b : b - a));
    expect(values, `Expected ${order} order ${contextLabel}`).toEqual(sorted);
  }

  /**
   * Verify URL hash contains sort=<hashParam> and top prices match the expected order.
   * @param {string} expectedHashParam
   * @param {'asc' | 'desc'} expectedOrder
   * @param {number} [limit=5]
   */
  async verifySortHashAndPrices(expectedHashParam, expectedOrder, limit = 5) {
    expect(this.getCurrentUrl()).toContain(`sort=${expectedHashParam}`);
    const prices = await this.getTopNumericMetrics('price', limit);
    this.assertOrdered(prices, expectedOrder, `for sort=${expectedHashParam}`);
  }

  /**
   * Apply a sidebar filter checkbox (e.g., "Babyhug", "Upto 10%") and wait for grid update.
   * @param {string} filterLabel
   */
  async applySidebarFilter(filterLabel) {
    const link = this.sortPage.filterCheckboxLink(filterLabel);
    await link.waitFor({ state: 'attached', timeout: 15000 });
    const prevHash = this.getCurrentUrl().split('#')[1] || '';
    const filterApiPromise = this.page
      .waitForResponse((res) => res.url().includes('GetSearchResultProductsFilters'), {
        timeout: 15000,
      })
      .catch(() => null);

    // Click via DOM evaluate without scrolling the window down into infinite-scroll pagination
    await link.evaluate((el) => el.click());
    await filterApiPromise;
    await expect
      .poll(() => this.getCurrentUrl().split('#')[1] || '', { timeout: 15000 })
      .not.toBe(prevHash);
    await this.page.waitForTimeout(500);
  }

  /**
   * Verify exact item count on the filtered grid and both asc & desc ordering.
   * @param {number} expectedCount
   */
  async verifySmallSetSortBoundary(expectedCount) {
    const count = await this.sortPage.productCards.count();
    expect(count).toBe(expectedCount);

    await this.selectSortOption('Price: Low To High');
    const ascPrices = await this.getTopNumericMetrics('price', expectedCount);
    expect(ascPrices.length).toBe(expectedCount);
    this.assertOrdered(ascPrices, 'asc', 'on 3-item filtered set');

    await this.selectSortOption('Price: High To Low');
    const descPrices = await this.getTopNumericMetrics('price', expectedCount);
    expect(descPrices.length).toBe(expectedCount);
    this.assertOrdered(descPrices, 'desc', 'on 3-item filtered set');
    expect(descPrices).toEqual([...ascPrices].reverse());
  }

  /**
   * Verify default dropdown label and exact 6 visible static sort options.
   * @param {string[]} expectedOptions
   */
  async verifyStaticDropdownIdentity(expectedOptions) {
    const defaultText = await this.getText(this.sortPage.sortDropdown);
    expect(defaultText).toContain('Sort by:');
    const activeLabel = await this.getText(this.sortPage.sortSelectedLabel);
    expect(['Best Seller', 'Select']).toContain(activeLabel);

    await this.openSortDropdown();
    const visibleTexts = (await this.sortPage.sortVisibleOptions.allInnerTexts()).map((t) =>
      t.trim()
    );
    expect(visibleTexts).toEqual(expectedOptions);
  }

  /**
   * Verify URL hash contains sort=<hashParam> and >= 1 product card renders.
   * @param {string} hashParam
   */
  async verifyHashAndCardsPresent(hashParam) {
    expect(this.getCurrentUrl()).toContain(`sort=${hashParam}`);
    expect(await this.sortPage.productCards.count()).toBeGreaterThanOrEqual(1);
  }

  /**
   * Load sort_modes.json, select each sort mode, and record URL hash, values, and asset errors.
   * @param {string} relativePath
   */
  async runSortModesFromJson(relativePath) {
    const fullPath = path.resolve(process.cwd(), relativePath);
    const modes = JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
    this.jsonResults = [];

    for (const mode of modes) {
      await this.selectSortOption(mode.label);
      const values = await this.getTopNumericMetrics(mode.metric, 5);
      this.jsonResults.push({
        ...mode,
        url: this.getCurrentUrl(),
        values,
        errors: this.assetErrors.filter((e) => e.status === 403 || e.status >= 500),
      });
    }
  }

  /**
   * Assert every JSON sort mode passed hash match, numerical order, and zero asset errors.
   */
  verifyJsonSortModes() {
    expect(this.jsonResults.length).toBeGreaterThan(0);
    for (const res of this.jsonResults) {
      expect(res.url).toContain(`sort=${res.hash}`);
      expect(res.errors).toEqual([]);
      this.assertOrdered(res.values, res.order, `for JSON mode ${res.label}`);
    }
  }

  /**
   * Load sort_filter_matrix.csv and execute each sort + sidebar filter combination.
   * @param {string} relativePath
   */
  async runSortFilterMatrixFromCsv(relativePath) {
    const fullPath = path.resolve(process.cwd(), relativePath);
    const lines = fs
      .readFileSync(fullPath, 'utf-8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const [, ...rows] = lines;
    this.csvResults = [];

    for (const line of rows) {
      const [sortLabel, brand, discount, expectedOrder] = line.split(',').map((s) => s.trim());
      await this.openBathListing();
      await this.selectSortOption(sortLabel);
      if (brand) {
        await this.applySidebarFilter(brand);
      }
      if (discount) {
        await this.applySidebarFilter(discount);
      }
      const activeSort = await this.getText(this.sortPage.sortSelectedLabel);
      const prices = await this.getTopNumericMetrics('price', 5);
      this.csvResults.push({
        sortLabel,
        brand,
        discount,
        expectedOrder,
        activeSort,
        prices,
      });
    }
  }

  /**
   * Assert active sort stayed intact across filters and top prices matched expected order.
   */
  verifyCsvSortFilterMatrix() {
    expect(this.csvResults.length).toBeGreaterThan(0);
    for (const res of this.csvResults) {
      expect(res.activeSort).toBe(res.sortLabel);
      this.assertOrdered(
        res.prices,
        res.expectedOrder,
        `for CSV (${res.sortLabel}, ${res.brand}, ${res.discount})`
      );
    }
  }

  /**
   * Navigate to homepage and return via browser Back button.
   */
  async navigateHomeAndGoBack() {
    await this.navigateTo(this.sortPage.homeUrl);
    await this.page.goBack({ waitUntil: 'domcontentloaded', timeout: 30000 });
    await this.sortPage.productCards.first().waitFor({ state: 'visible', timeout: 15000 });
    await this.page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
    await this.page.waitForTimeout(800);
  }

  /**
   * Verify sort label, filtered item count, URL hash, and descending order persisted across Back.
   * @param {string} expectedSortLabel
   * @param {number} expectedItemCount
   * @param {'asc' | 'desc'} expectedOrder
   */
  async verifyPersistedSortAndFilters(expectedSortLabel, expectedItemCount, expectedOrder) {
    expect(await this.getText(this.sortPage.sortSelectedLabel)).toBe(expectedSortLabel);
    expect(this.getCurrentUrl()).toContain('sort=PriceHighToLow');
    expect(await this.sortPage.productCards.count()).toBe(expectedItemCount);
    const prices = await this.getTopNumericMetrics('price', expectedItemCount);
    this.assertOrdered(prices, expectedOrder, 'after browser Back navigation');
  }
}

module.exports = FirstCrySortActions;
