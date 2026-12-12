/**
 * Page Object containing FirstCry Location header trigger, modal, pincode input, and error locators.
 */
class FirstCryLocationPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.homeUrl = 'https://www.firstcry.com/';

    this.locationTrigger = page.locator('#geoLocation').first();
    this.locationModal = page.locator('#NonLoginLocation').first();
    this.modalTitle = page.locator('#NonLoginLocation .statr-block .M17_42').first();
    this.signInAddressLink = page.locator('#NonLoginLocation .sign-blk').first();
    this.enterPincodeLink = page.locator('#pincodetext .text-location').first();
    this.pincodeInput = page.locator('#nonlpincode').first();
    this.applyButton = page.locator('#epincode .appl-but').first();
    this.pincodeError = page.locator('#epincode .geoerr').first();
    this.closeModalIcon = page.locator('#NonLoginLocation .cross-icon').first();
  }
}

module.exports = FirstCryLocationPage;
