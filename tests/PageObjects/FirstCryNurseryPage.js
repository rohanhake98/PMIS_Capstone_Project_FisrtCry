/**
 * Page Object containing FirstCry Nursery module, Search, and Cart locators.
 */
class FirstCryNurseryPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.nurseryUrl =
      'https://www.firstcry.com/nursery/8/0/0?sort=bestseller&ref2=menu_dd_catlanding';

    this.searchBox = page.locator('#search_box');
    this.searchIcon = page.locator('.search-button').first();
    this.searchError = page.locator('#search-error');
    this.pageHeading = page.locator('h1').first();
    this.productCards = page.locator('.list_block');
    this.cartLink = page.locator('a[href*="checkout.firstcry.com"]').first();
    this.cartDrawer = page.locator('#cart_drawer, .cart-drawer, .mini-cart, .cart_popup').first();
    this.body = page.locator('body');
  }
}

module.exports = FirstCryNurseryPage;
