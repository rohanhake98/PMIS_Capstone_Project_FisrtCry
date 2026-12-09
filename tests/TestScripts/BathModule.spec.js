const { test } = require('@playwright/test');
const FirstCryBathActions = require('../PageActions/FirstCryBathActions');

test.describe('TS_BATH_MIX_10 - FirstCry Bath Module POM Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_BATH_01 Guest searches for a valid Bath product', async ({ page }) => {
    const bath = new FirstCryBathActions(page);
    await bath.openBathPage();
    await bath.searchViaHeader('Cetaphil Baby');
    await bath.verifySearchResults('Cetaphil');
  });

  test('TC_BATH_02 Garbage search shows Did you mean fallback without errors', async ({ page }) => {
    const bath = new FirstCryBathActions(page);
    await bath.openBathPage();
    await bath.searchViaHeader('zzzqqq123!!@@');
    await bath.verifyStrictGarbageFallback('zzzqqq123');
  });

  test('TC_BATH_03 Empty search shows a validation message and keeps the page', async ({ page }) => {
    const bath = new FirstCryBathActions(page);
    await bath.openBathPage();
    await bath.submitEmptySearchViaIcon();
    await bath.verifyEmptySearchBlocked('Please enter');
  });

  test('TC_BATH_04 Cart badge persists at 10 items across page reload without opening drawer', async ({
    page,
  }) => {
    const bath = new FirstCryBathActions(page);
    await bath.openBathPage();
    await bath.addBathProductsToCart(10);
    await bath.reloadAndVerifyCartPersists('10');
  });

  test('TC_BATH_05 Bath landing page loads with correct title, heading, and products', async ({
    page,
  }) => {
    const bath = new FirstCryBathActions(page);
    await bath.freshLoadBathPage();
    await bath.verifyBathLandingIdentity('Bath');
  });

  const subcategories = [
    'Baby Creams & Ointments',
    'Bathing Accessories',
    'Grooming',
    'Lotions, Oils & Powders',
    'Soaps, Shampoos & Body Wash',
  ];

  for (const subcategory of subcategories) {
    test(`TC_BATH_06 Browse Bath sidebar subcategory: ${subcategory}`, async ({ page }) => {
      const bath = new FirstCryBathActions(page);
      await bath.openBathPage();
      await bath.openBathSidebarSubcategory(subcategory);
      await bath.verifyBathSubcategoryLoaded(subcategory);
    });
  }

  test('TC_BATH_07 Search multiple keywords from bath_keywords.json', async ({ page }) => {
    const bath = new FirstCryBathActions(page);
    await bath.searchKeywordsFromJson('BDD/TestData/bath_keywords.json');
    bath.verifyJsonKeywordResults();
  });

  test('TC_BATH_08 Search mixed keywords from bath_keywords.csv', async ({ page }) => {
    const bath = new FirstCryBathActions(page);
    await bath.searchKeywordsFromCsv('BDD/TestData/bath_keywords.csv');
    bath.verifyCsvKeywordResults();
  });

  test('TC_BATH_09 Product detail page matches clicked search card title and price', async ({
    page,
  }) => {
    const bath = new FirstCryBathActions(page);
    await bath.openBathPage();
    await bath.searchViaHeader('Baby Shampoo');
    await bath.openFirstProductDetailPage();
    await bath.verifyProductDetailPage();
  });
});
