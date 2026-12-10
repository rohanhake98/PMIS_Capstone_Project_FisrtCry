const FirstCryStoreActions = require('../BaseLibrary/FirstCryStoreActions');
const FirstCryNurseryPage = require('../PageObjects/FirstCryNurseryPage');

/**
 * Page Actions for the FirstCry Nursery module, extending shared FirstCryStoreActions.
 */
class FirstCryNurseryActions extends FirstCryStoreActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    const nurseryPage = new FirstCryNurseryPage(page);
    super(page, nurseryPage, nurseryPage.nurseryUrl);
    this.nurseryPage = nurseryPage;
  }

  async openNurseryPage() {
    await this.openCategoryPage();
  }

  async freshLoadNurseryPage() {
    await this.freshLoadCategoryPage();
  }

  async addNurseryProductsToCart(targetCount) {
    await this.addProductsToCart(targetCount);
  }

  async verifyNurseryLandingIdentity(expectedWord) {
    await this.verifyCategoryLandingIdentity(expectedWord);
  }
}

module.exports = FirstCryNurseryActions;
