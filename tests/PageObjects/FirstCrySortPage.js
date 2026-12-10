/**
 * Page Object containing FirstCry Bath Sort dropdown, price/discount, and sidebar filter locators.
 */
class FirstCrySortPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.bathUrl =
      'https://www.firstcry.com/bath-and-skincare/3/0/0?sort=bestseller&ref2=menu_dd_catlanding';
    this.invalidSortUrl =
      'https://www.firstcry.com/bath-and-skincare/3/0/0?sort=bestseller&ref2=menu_dd_catlanding#sort=InvalidSortXYZ';
    this.homeUrl = 'https://www.firstcry.com/';

    this.searchBox = page.locator('#search_box');
    this.searchIcon = page.locator('.search-button').first();
    this.searchError = page.locator('#search-error');
    this.pageHeading = page.locator('h1').first();
    this.productCards = page.locator('#maindiv .list_block');
    this.cartLink = page.locator('a[href*="checkout.firstcry.com"]').first();
    this.cartDrawer = page.locator('#cart_drawer, .cart-drawer, .mini-cart, .cart_popup').first();
    this.body = page.locator('body');

    this.sortDropdown = page.locator('.sort-select').first();
    this.sortSelectedLabel = page.locator('.sort-select-content').first();
    this.sortVisibleOptions = page.locator('.sort-menu li:visible');
    this.sortPriceOption = page.locator('.sort-menu li.sortpr').first();
    this.salePrices = page.locator('#maindiv .list_block .r1.B14_42');
    this.discountLabels = page.locator('#maindiv .list_block .r3.R12_red');
  }

  /**
   * Locate a sidebar filter checkbox link by its label prefix (e.g., "Babyhug", "Upto 10%").
   * @param {string} label
   * @returns {import('@playwright/test').Locator}
   */
  filterCheckboxLink(label) {
    return this.page.locator(`a[aria-label^="Sort by ${label} ("]`).first();
  }
}

module.exports = FirstCrySortPage;
