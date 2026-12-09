const { expect } = require('@playwright/test');
const FirstCryStoreActions = require('../BaseLibrary/FirstCryStoreActions');
const FirstCryBathPage = require('../PageObjects/FirstCryBathPage');

/**
 * Page Actions for the FirstCry Bath module, extending shared FirstCryStoreActions.
 */
class FirstCryBathActions extends FirstCryStoreActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    const bathPage = new FirstCryBathPage(page);
    super(page, bathPage, bathPage.bathUrl);
    this.bathPage = bathPage;
    this.pdpPage = null;
    this.expectedCardTitle = '';
    this.expectedCardPrice = null;
    this.expectedSidebarCount = null;
    this.selectedSubcategory = '';
  }

  async openBathPage() {
    this.startAssetErrorMonitoring();
    await this.openCategoryPage();
  }

  async freshLoadBathPage() {
    await this.freshLoadCategoryPage();
  }

  /**
   * TC_BATH_02: Verify garbage search returns HTTP 200, URL reflects query, "Did you mean" renders,
   * zero 4xx/5xx FirstCry errors or uncaught JS errors occur, and #search_box stays enabled.
   * @param {string} expectedQueryPart
   */
  async verifyStrictGarbageFallback(expectedQueryPart) {
    expect(this.lastStatus).toBe(200);
    expect(this.getCurrentUrl().toLowerCase()).toContain(expectedQueryPart.toLowerCase());

    const bodyText = await this.getOptionalText(this.bathPage.body);
    expect(bodyText).toContain('Did you mean');
    expect(this.apiErrors).toEqual([]);
    expect(this.pageErrors).toEqual([]);
    expect(await this.isVisible(this.bathPage.searchBox)).toBe(true);
    expect(await this.isEnabled(this.bathPage.searchBox)).toBe(true);
  }

  /**
   * TC_BATH_04: Add 10 distinct Bath products, verify badge = 10, reload page, and verify persistence.
   * @param {number} targetCount
   */
  async addBathProductsToCart(targetCount) {
    await this.addProductsToCart(targetCount);
  }

  async reloadAndVerifyCartPersists(expectedBadgeCount) {
    await this.verifyCartBoundary(expectedBadgeCount);
    const response = await this.reloadPage();
    expect(response ? response.status() : null).toBe(200);
    await this.page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
    await expect
      .poll(async () => await this.getCartBadgeCount(), { timeout: 15000 })
      .toBe(expectedBadgeCount);
    await this.verifyCartBoundary(expectedBadgeCount);
  }

  async verifyBathLandingIdentity(expectedWord) {
    await this.verifyCategoryLandingIdentity(expectedWord);
  }

  /**
   * TC_BATH_06: Click a Bath sidebar subcategory and capture its sidebar count for comparison.
   * @param {string} subcategoryName
   */
  async openBathSidebarSubcategory(subcategoryName) {
    this.selectedSubcategory = subcategoryName;
    const link = this.bathPage.subcategoryLink(subcategoryName);
    await link.waitFor({ state: 'visible', timeout: 15000 });

    const sidebarText = await this.getText(link);
    const match = sidebarText.match(/\((\d+)\)/);
    this.expectedSidebarCount = match ? parseInt(match[1], 10) : null;
    expect(this.expectedSidebarCount).toBeGreaterThan(0);

    const filterApiPromise = this.page
      .waitForResponse((res) => res.url().includes('GetSearchResultProductsFilters'), {
        timeout: 15000,
      })
      .catch(() => null);

    await link.evaluate((el) => el.click());
    await filterApiPromise;
    await expect
      .poll(async () => await this.getOptionalText(this.bathPage.pageHeading), { timeout: 15000 })
      .toContain(subcategoryName);
    await this.page.waitForTimeout(400);
  }

  /**
   * Verify subcategory H1, header item count alignment with sidebar count, product cards, and 0 errors.
   * @param {string} subcategoryName
   */
  async verifyBathSubcategoryLoaded(subcategoryName) {
    const h1Text = await this.getText(this.bathPage.pageHeading);
    expect(h1Text).toContain(subcategoryName);

    // Allow small live-cache delta (up to 2% or 10 items) and poll until header count updates
    const maxDelta = Math.max(10, Math.ceil(this.expectedSidebarCount * 0.02));
    await expect
      .poll(
        async () => {
          const txt = await this.getText(this.bathPage.headerItemCount).catch(() => '');
          const m = txt.match(/(\d+)/);
          const count = m ? parseInt(m[1], 10) : 0;
          return count > 0 ? Math.abs(count - this.expectedSidebarCount) : Number.MAX_SAFE_INTEGER;
        },
        {
          timeout: 15000,
          message: `Header count should align within ${maxDelta} of sidebar count (${this.expectedSidebarCount})`,
        }
      )
      .toBeLessThanOrEqual(maxDelta);

    expect(await this.bathPage.productCards.count()).toBeGreaterThanOrEqual(1);
    expect(this.assetErrors).toEqual([]);
  }

  /**
   * TC_BATH_09: Capture first product card title and sale price, then click to open PDP in new tab.
   */
  async openFirstProductDetailPage() {
    await this.bathPage.firstProductLink.waitFor({ state: 'visible', timeout: 15000 });
    await this.bathPage.firstProductLink.scrollIntoViewIfNeeded();

    const titleAttr = await this.bathPage.firstProductLink.getAttribute('title');
    const cardDisplayText = await this.getText(this.bathPage.firstProductLink);
    this.expectedCardTitle = (titleAttr || cardDisplayText.replace(/\.\.\.$/, '')).trim();

    const rawCardPrice = await this.getText(this.bathPage.firstProductPrice);
    this.expectedCardPrice = parseFloat(rawCardPrice.replace(/[^\d.]/g, ''));
    expect(this.expectedCardTitle.length).toBeGreaterThan(0);
    expect(Number.isNaN(this.expectedCardPrice)).toBe(false);

    const popupPromise = this.page.context().waitForEvent('page', { timeout: 15000 }).catch(() => null);
    await this.clickElement(this.bathPage.firstProductLink);

    const newTab = await popupPromise;
    this.pdpPage = newTab || this.page;
    await this.pdpPage.waitForLoadState('domcontentloaded', { timeout: 30000 });
  }

  /**
   * Verify PDP URL, exact product title & sale price match with the listing card, and active Add to Cart.
   */
  async verifyProductDetailPage() {
    const targetPage = this.pdpPage || this.page;
    const pdpObjects = new FirstCryBathPage(targetPage);

    expect(targetPage.url()).toContain('/product-detail');

    const pdpTitle = (await targetPage.locator('h1').first().innerText()).trim();
    expect(pdpTitle.length).toBeGreaterThan(0);
    expect(pdpTitle.toLowerCase()).toContain(this.expectedCardTitle.toLowerCase());

    await pdpObjects.pdpVisiblePrice.waitFor({ state: 'visible', timeout: 15000 });
    const rawPdpPrice =
      (await pdpObjects.pdpPrice.count()) > 0
        ? ((await pdpObjects.pdpPrice.textContent()) || '').trim()
        : (await pdpObjects.pdpVisiblePrice.innerText()).trim();
    const pdpPrice = parseFloat(rawPdpPrice.replace(/[^\d.]/g, ''));
    expect(pdpPrice).toBe(this.expectedCardPrice);

    await pdpObjects.pdpAddToCartButton.waitFor({ state: 'visible', timeout: 15000 });
    expect(await pdpObjects.pdpAddToCartButton.isEnabled()).toBe(true);
  }
}

module.exports = FirstCryBathActions;
