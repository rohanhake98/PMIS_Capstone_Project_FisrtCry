const { test } = require('@playwright/test');
const FirstCryNurseryActions = require('../PageActions/FirstCryNurseryActions');

test.describe('TS_NURSERY_MIX_11 - FirstCry Nursery Module POM Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_NURSERY_11_01 Guest searches for a valid Nursery product', async ({ page }) => {
    const nursery = new FirstCryNurseryActions(page);
    await nursery.openNurseryPage();
    await nursery.searchViaHeader('baby crib');
    await nursery.verifySearchResults('Crib');
  });

  test('TC_NURSERY_11_02 Garbage search shows fallback results without breaking the page', async ({
    page,
  }) => {
    const nursery = new FirstCryNurseryActions(page);
    await nursery.openNurseryPage();
    await nursery.searchViaHeader('qqqzzz999!!!');
    await nursery.verifyFallbackSearchResults();
  });

  test('TC_NURSERY_11_03 Empty search shows a validation message and keeps the page', async ({
    page,
  }) => {
    const nursery = new FirstCryNurseryActions(page);
    await nursery.openNurseryPage();
    await nursery.submitEmptySearchViaIcon();
    await nursery.verifyEmptySearchBlocked('Please enter');
  });

  test('TC_NURSERY_11_04 Cart badge updates to 10 items without opening the cart drawer', async ({
    page,
  }) => {
    const nursery = new FirstCryNurseryActions(page);
    await nursery.openNurseryPage();
    await nursery.addNurseryProductsToCart(10);
    await nursery.verifyCartBoundary('10');
  });

  test('TC_NURSERY_11_05 Nursery landing page loads with correct title, heading, and products', async ({
    page,
  }) => {
    const nursery = new FirstCryNurseryActions(page);
    await nursery.freshLoadNurseryPage();
    await nursery.verifyNurseryLandingIdentity('Nursery');
  });

  const subTopics = ['cribs', 'bedding', 'decor', 'lighting'];

  for (const topic of subTopics) {
    test(`TC_NURSERY_11_06 Browse Nursery sub-topic: ${topic}`, async ({ page }) => {
      const nursery = new FirstCryNurseryActions(page);
      await nursery.openSubTopicRoute(topic);
      await nursery.verifySubTopicLoaded(topic);
    });
  }

  test('TC_NURSERY_11_07 Search multiple Nursery keywords from nursery_keywords.json', async ({
    page,
  }) => {
    const nursery = new FirstCryNurseryActions(page);
    await nursery.searchKeywordsFromJson('BDD/TestData/nursery_keywords.json');
    nursery.verifyJsonKeywordResults();
  });

  test('TC_NURSERY_11_08 Search mixed Nursery keywords from nursery_keywords.csv', async ({
    page,
  }) => {
    const nursery = new FirstCryNurseryActions(page);
    await nursery.searchKeywordsFromCsv('BDD/TestData/nursery_keywords.csv');
    nursery.verifyCsvKeywordResults();
  });
});
