const fs = require('fs');
const path = require('path');
const { expect } = require('@playwright/test');
const FirstCryStoreActions = require('../BaseLibrary/FirstCryStoreActions');
const FirstCrySubFilterPage = require('../PageObjects/FirstCrySubFilterPage');

/**
 * Page Actions for Sidebar Filter Search Box Verification (TS_SUBFILTER_SEARCH).
 */
class FirstCrySubFilterActions extends FirstCryStoreActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    const subFilterPage = new FirstCrySubFilterPage(page);
    super(page, subFilterPage, subFilterPage.bathUrl);
    this.subFilterPage = subFilterPage;
    this.pageErrors = [];
    this.jsonResults = [];
    this.csvResults = [];
  }

  /**
   * Open Bath listing page and wait for sidebar scripts and product cards to load.
   */
  async openBathForSubFilters() {
    this.pageErrors = [];
    this.page.on('pageerror', (err) => this.pageErrors.push(err.message));
    await this.openCategoryPage();
    await this.subFilterPage.productCards.first().waitFor({ state: 'visible', timeout: 15000 });
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    await this.page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  }

  /**
   * Type a query into one of the nested sidebar search boxes and trigger keyup filtering.
   * @param {string} placeholder
   * @param {string} query
   */
  async typeInSidebarSearch(placeholder, query) {
    const input = this.subFilterPage.searchInput(placeholder);
    await input.waitFor({ state: 'visible', timeout: 15000 });
    await input.scrollIntoViewIfNeeded();
    await input.click();
    await input.fill(query);
    await input.dispatchEvent('keyup');
    await this.page.waitForTimeout(350);
  }

  /**
   * Return normalized visible option labels (using title attribute for color swatches when present).
   * @param {string} placeholder
   * @returns {Promise<string[]>}
   */
  async getVisibleOptionLabels(placeholder) {
    const options = this.subFilterPage.visibleOptions(placeholder);
    return options.evaluateAll((els) =>
      els.map((el) => (el.getAttribute('title') || el.innerText || '').trim().replace(/\s+/g, ' '))
    );
  }

  /**
   * Assert all visible options match the given substring (case-insensitive).
   * @param {string} placeholder
   * @param {string} expectedSubstring
   * @param {number} [minCount=1]
   */
  async verifyFilteredOptionsMatch(placeholder, expectedSubstring, minCount = 1) {
    const labels = await this.getVisibleOptionLabels(placeholder);
    expect(labels.length).toBeGreaterThanOrEqual(minCount);
    const needle = expectedSubstring.toLowerCase();
    for (const label of labels) {
      expect(label.toLowerCase(), `Expected "${label}" to contain "${expectedSubstring}"`).toContain(
        needle
      );
    }
  }

  /**
   * Check a brand checkbox from the Brands sidebar section and wait for grid update.
   * @param {string} brandName
   */
  async checkBrandCheckbox(brandName) {
    const checkbox = this.subFilterPage.brandCheckboxLink(brandName);
    await checkbox.waitFor({ state: 'visible', timeout: 15000 });
    const prevHash = this.getCurrentUrl().split('#')[1] || '';
    const filterApiPromise = this.page
      .waitForResponse((res) => res.url().includes('GetSearchResultProductsFilters'), {
        timeout: 15000,
      })
      .catch(() => null);

    await checkbox.evaluate((el) => el.click());
    await filterApiPromise;
    await expect
      .poll(() => this.getCurrentUrl().split('#')[1] || '', { timeout: 15000 })
      .not.toBe(prevHash);
    await this.page.waitForTimeout(400);
  }

  /**
   * Verify product grid updated and active brand chip is displayed.
   * @param {string} expectedChipText
   */
  async verifyBrandApplied(expectedChipText) {
    expect(await this.subFilterPage.productCards.count()).toBeGreaterThan(0);
    const chipTexts = (await this.subFilterPage.activeFilterChips.allInnerTexts()).map((t) =>
      t.trim().replace(/\s+/g, ' ')
    );
    expect(
      chipTexts.some((t) => t.toLowerCase().includes(expectedChipText.toLowerCase())),
      `Expected active chip containing "${expectedChipText}", got ${JSON.stringify(chipTexts)}`
    ).toBeTruthy();
  }

  /**
   * Verify empty state: 0 visible options, inline "No exact matches found" visible, input usable, 0 JS errors.
   * @param {string} placeholder
   * @param {string} expectedErrorText
   */
  async verifyNoMatchesState(placeholder, expectedErrorText = 'No exact matches found') {
    const labels = await this.getVisibleOptionLabels(placeholder);
    expect(labels.length).toBe(0);

    const msgLocator = this.subFilterPage.noMatchMessage(placeholder);
    await expect(msgLocator).toBeVisible();
    expect(await this.getText(msgLocator)).toContain(expectedErrorText);

    const input = this.subFilterPage.searchInput(placeholder);
    expect(await input.isVisible()).toBe(true);
    expect(await input.isEnabled()).toBe(true);
    expect(this.pageErrors).toEqual([]);
  }

  /**
   * Verify clearing Search By Brand restores the full list (starting with "1st Step")
   * and typing "a" immediately filters out "1st Step".
   */
  async verifyEmptyRestoreAndSingleCharFilter() {
    await this.typeInSidebarSearch('Search By Brand', '');
    const restoredLabels = await this.getVisibleOptionLabels('Search By Brand');
    expect(restoredLabels.length).toBeGreaterThan(20);
    expect(restoredLabels.some((l) => l.includes('1st Step'))).toBe(true);

    await this.typeInSidebarSearch('Search By Brand', 'a');
    const singleCharLabels = await this.getVisibleOptionLabels('Search By Brand');
    expect(singleCharLabels.length).toBeGreaterThan(0);
    expect(singleCharLabels.some((l) => l.includes('1st Step'))).toBe(false);
    expect(singleCharLabels.every((l) => l.toLowerCase().includes('a'))).toBe(true);
  }

  /**
   * Verify all expected sidebar search inputs are visible, enabled, and match exact placeholders.
   * @param {string[]} placeholders
   */
  async verifyStaticSidebarSearchBoxes(placeholders) {
    for (const ph of placeholders) {
      const input = this.subFilterPage.searchInput(ph);
      await input.scrollIntoViewIfNeeded();
      await expect(input).toBeVisible();
      await expect(input).toBeEnabled();
      expect(await input.getAttribute('placeholder')).toBe(ph);
    }
  }

  /**
   * Load subfilter_negative.json and verify negative state + clear restore across all 3 boxes.
   * @param {string} relativePath
   */
  async runNegativeJsonCases(relativePath) {
    const fullPath = path.resolve(process.cwd(), relativePath);
    const entries = JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
    this.jsonResults = [];

    for (const entry of entries) {
      const initialCount = (await this.getVisibleOptionLabels(entry.placeholder)).length;
      await this.typeInSidebarSearch(entry.placeholder, entry.query);
      const filteredCount = (await this.getVisibleOptionLabels(entry.placeholder)).length;
      const errVisible = await this.subFilterPage
        .noMatchMessage(entry.placeholder)
        .isVisible()
        .catch(() => false);
      const errText = await this.getOptionalText(
        this.subFilterPage.noMatchMessage(entry.placeholder)
      );

      await this.typeInSidebarSearch(entry.placeholder, '');
      const restoredCount = (await this.getVisibleOptionLabels(entry.placeholder)).length;

      this.jsonResults.push({
        ...entry,
        initialCount,
        filteredCount,
        errVisible,
        errText,
        restoredCount,
      });
    }
  }

  /**
   * Assert every negative JSON entry showed "No exact matches found" and restored its full list.
   */
  verifyNegativeJsonResults() {
    expect(this.jsonResults.length).toBeGreaterThan(0);
    for (const res of this.jsonResults) {
      expect(res.filteredCount, `Expected 0 options for ${res.placeholder}`).toBe(0);
      expect(res.errVisible, `Expected error visible for ${res.placeholder}`).toBe(true);
      expect(res.errText).toContain('No exact matches found');
      expect(res.restoredCount, `Expected full list restored for ${res.placeholder}`).toBe(
        res.initialCount
      );
    }
  }

  /**
   * Load subfilter_matrix.csv and test each placeholder + query row.
   * @param {string} relativePath
   */
  async runCsvMatrix(relativePath) {
    const fullPath = path.resolve(process.cwd(), relativePath);
    const lines = fs
      .readFileSync(fullPath, 'utf-8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const [, ...rows] = lines;
    this.csvResults = [];

    for (const line of rows) {
      const [placeholder, query, expectMatch] = line.split(',').map((s) => s.trim());
      await this.typeInSidebarSearch(placeholder, query);
      const visibleCount = (await this.getVisibleOptionLabels(placeholder)).length;
      const errVisible = await this.subFilterPage
        .noMatchMessage(placeholder)
        .isVisible()
        .catch(() => false);
      const errText = await this.getOptionalText(this.subFilterPage.noMatchMessage(placeholder));

      await this.typeInSidebarSearch(placeholder, '');
      this.csvResults.push({
        placeholder,
        query,
        expectMatch: expectMatch.toLowerCase(),
        visibleCount,
        errVisible,
        errText,
      });
    }
  }

  /**
   * Assert CSV yes rows show >= 1 option and no rows show 0 options + "No exact matches found".
   */
  verifyCsvMatrixResults() {
    expect(this.csvResults.length).toBeGreaterThan(0);
    for (const res of this.csvResults) {
      if (res.expectMatch === 'yes') {
        expect(
          res.visibleCount,
          `Expected >= 1 option for (${res.placeholder}, ${res.query})`
        ).toBeGreaterThanOrEqual(1);
      } else {
        expect(
          res.visibleCount,
          `Expected 0 options for (${res.placeholder}, ${res.query})`
        ).toBe(0);
        expect(res.errVisible).toBe(true);
        expect(res.errText).toContain('No exact matches found');
      }
    }
  }
}

module.exports = FirstCrySubFilterActions;
