/**
 * Page Object containing FirstCry Bath sidebar nested search boxes, option lists, and filter chips.
 */
class FirstCrySubFilterPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.bathUrl =
      'https://www.firstcry.com/bath-and-skincare/3/0/0?sort=bestseller&ref2=menu_dd_catlanding';

    this.searchBox = page.locator('#search_box');
    this.searchIcon = page.locator('.search-button').first();
    this.searchError = page.locator('#search-error');
    this.pageHeading = page.locator('h1').first();
    this.productCards = page.locator('#maindiv .list_block');
    this.cartLink = page.locator('a[href*="checkout.firstcry.com"]').first();
    this.cartDrawer = page.locator('#cart_drawer, .cart-drawer, .mini-cart, .cart_popup').first();
    this.body = page.locator('body');
    this.activeFilterChips = page.locator('.shop .scmid');
  }

  /**
   * Locate a nested sidebar search input by exact placeholder.
   * @param {string} placeholder
   * @returns {import('@playwright/test').Locator}
   */
  searchInput(placeholder) {
    return this.page.locator(`.brand_cn input.intp[placeholder="${placeholder}"]`).first();
  }

  /**
   * Locate the .brand_cn section container wrapping the given search placeholder.
   * @param {string} placeholder
   * @returns {import('@playwright/test').Locator}
   */
  sectionContainer(placeholder) {
    return this.searchInput(placeholder).locator(
      'xpath=ancestor::div[contains(@class,"brand_cn")][1]'
    );
  }

  /**
   * Locate visible filter options (LI for Brand/Price or color swatch SPAN for Color).
   * @param {string} placeholder
   * @returns {import('@playwright/test').Locator}
   */
  visibleOptions(placeholder) {
    return this.sectionContainer(placeholder)
      .locator('ul li, .colorflt span.spn1')
      .filter({ visible: true });
  }

  /**
   * Locate the inline "No exact matches found" error span inside a sidebar section.
   * @param {string} placeholder
   * @returns {import('@playwright/test').Locator}
   */
  noMatchMessage(placeholder) {
    return this.sectionContainer(placeholder).locator('.srch-error').first();
  }

  /**
   * Locate a brand checkbox link inside the Brands sidebar section.
   * @param {string} brandName
   * @returns {import('@playwright/test').Locator}
   */
  brandCheckboxLink(brandName) {
    return this.sectionContainer('Search By Brand')
      .locator(`a[aria-label^="Sort by ${brandName} ("]`)
      .first();
  }
}

module.exports = FirstCrySubFilterPage;
