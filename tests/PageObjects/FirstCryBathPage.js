/**
 * Page Object containing FirstCry Bath module, Search, Cart, Subcategory, and PDP locators.
 */
class FirstCryBathPage {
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
    this.headerItemCount = page.locator('span.topr').first();
    this.productCards = page.locator('.list_block');
    this.firstProductLink = page.locator('.list_block a.R13_42[href*="/product-detail"]').first();
    this.firstProductPrice = page.locator('.list_block .r1.B14_42').first();
    this.addToCartButtons = page.locator('.ga_bn_btn_addcart');
    this.cartLink = page.locator('a[href*="checkout.firstcry.com"]').first();
    this.cartDrawer = page.locator('#cart_drawer, .cart-drawer, .mini-cart, .cart_popup').first();
    this.pdpPrice = page.locator('#seoprice').first();
    this.pdpVisiblePrice = page.locator('.prod-price').first();
    this.pdpAddToCartButton = page.locator('.acartGcartBtn.desktopview').first();
    this.body = page.locator('body');
  }

  /**
   * Locate a Bath sidebar subcategory link inside the left-rail category list.
   * @param {string} subcategoryName
   * @returns {import('@playwright/test').Locator}
   */
  subcategoryLink(subcategoryName) {
    return this.page.locator('.clothes a').filter({ hasText: subcategoryName }).first();
  }
}

module.exports = FirstCryBathPage;
