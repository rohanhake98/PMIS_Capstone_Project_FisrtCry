const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCryBathActions = require('../../tests/PageActions/FirstCryBathActions');

/**
 * Return the scenario-scoped FirstCryBathActions instance.
 * @param {object} world
 * @returns {FirstCryBathActions}
 */
function getBathActions(world) {
  if (!world.bathActions) {
    world.bathActions = new FirstCryBathActions(world.page);
  }
  return world.bathActions;
}

// === Shared Setup & Reusable Search ===
Given('the guest user opens the Bath page', async function () {
  await getBathActions(this).openBathPage();
});

// Shared by TC_BATH_01, TC_BATH_02, and TC_BATH_09
When('the user searches for {string}', async function (keyword) {
  await getBathActions(this).searchViaHeader(keyword);
});

// === TC_BATH_01: Guest searches for a valid Bath product ===
Then(
  'search results should load with title {string} and show products',
  async function (expectedTitle) {
    await getBathActions(this).verifySearchResults(expectedTitle);
  }
);

// === TC_BATH_02: Garbage search shows Did you mean fallback without errors ===
Then(
  'fallback {string} should appear for query {string} with status 200 and no errors',
  async function (_fallbackLabel, queryPart) {
    await getBathActions(this).verifyStrictGarbageFallback(queryPart);
  }
);

// === TC_BATH_03: Empty search shows a validation message and keeps the page ===
When('the user clears the search box and clicks the search icon', async function () {
  await getBathActions(this).submitEmptySearchViaIcon();
});

Then(
  'the page should not reload and should show {string}',
  async function (expectedValidationText) {
    await getBathActions(this).verifyEmptySearchBlocked(expectedValidationText);
  }
);

// === TC_BATH_04: Cart badge persists at 10 items across page reload without opening drawer ===
When(
  'the user adds {int} different Bath products to the cart',
  async function (targetCount) {
    await getBathActions(this).addBathProductsToCart(targetCount);
  }
);

Then(
  'the cart badge should show {string} before and after reload with the cart drawer closed',
  async function (expectedCount) {
    await getBathActions(this).reloadAndVerifyCartPersists(expectedCount);
  }
);

// === TC_BATH_05: Bath landing page loads with correct title, heading, and products ===
When('the guest user loads the Bath page freshly', async function () {
  await getBathActions(this).freshLoadBathPage();
});

Then(
  'the page title and heading should contain {string} with products and no asset errors',
  async function (expectedWord) {
    await getBathActions(this).verifyBathLandingIdentity(expectedWord);
  }
);

// === TC_BATH_06: Browse Bath sidebar subcategories ===
When('the user selects the Bath sidebar subcategory {string}', async function (subcategoryName) {
  await getBathActions(this).openBathSidebarSubcategory(subcategoryName);
});

Then(
  'the subcategory {string} should load with matching item count and products',
  async function (subcategoryName) {
    await getBathActions(this).verifyBathSubcategoryLoaded(subcategoryName);
  }
);

// === TC_BATH_07: Search multiple keywords from a JSON file ===
When('the guest user searches all keywords from JSON file {string}', async function (filePath) {
  await getBathActions(this).searchKeywordsFromJson(filePath);
});

Then('every JSON keyword search should return status 200 with products', function () {
  getBathActions(this).verifyJsonKeywordResults();
});

// === TC_BATH_08: Search mixed keywords from a CSV file ===
When('the guest user searches all rows from CSV file {string}', async function (filePath) {
  await getBathActions(this).searchKeywordsFromCsv(filePath);
});

Then('every CSV keyword search should match its expected result behavior', function () {
  getBathActions(this).verifyCsvKeywordResults();
});

// === TC_BATH_09: Product detail page matches clicked search card title and price ===
When('the user clicks the first product card', async function () {
  await getBathActions(this).openFirstProductDetailPage();
});

Then(
  'the product detail page should match the card title and price with an active Add to Cart button',
  async function () {
    await getBathActions(this).verifyProductDetailPage();
  }
);
