const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCryNurseryActions = require('../../tests/PageActions/FirstCryNurseryActions');

/**
 * Return the scenario-scoped FirstCryNurseryActions instance.
 * @param {object} world
 * @returns {FirstCryNurseryActions}
 */
function getNurseryActions(world) {
  if (!world.nurseryActions) {
    world.nurseryActions = new FirstCryNurseryActions(world.page);
  }
  return world.nurseryActions;
}

// === Shared Setup & Reusable Search ===
Given('the guest user opens the Nursery page', async function () {
  await getNurseryActions(this).openNurseryPage();
});

// Shared by TC_NURSERY_11_01 and TC_NURSERY_11_02
When('the Nursery user searches for {string}', async function (keyword) {
  await getNurseryActions(this).searchViaHeader(keyword);
});

// === TC_NURSERY_11_01: Guest searches for a valid Nursery product ===
Then(
  'Nursery search results should load with title {string} and show products',
  async function (expectedTitle) {
    await getNurseryActions(this).verifySearchResults(expectedTitle);
  }
);

// === TC_NURSERY_11_02: Garbage search shows fallback results without breaking the page ===
Then(
  'Nursery fallback results should appear with status 200 and a working search box',
  async function () {
    await getNurseryActions(this).verifyFallbackSearchResults();
  }
);

// === TC_NURSERY_11_03: Empty search shows a validation message and keeps the page ===
When('the Nursery user clears the search box and clicks the search icon', async function () {
  await getNurseryActions(this).submitEmptySearchViaIcon();
});

Then(
  'the Nursery page should not reload and should show {string}',
  async function (expectedValidationText) {
    await getNurseryActions(this).verifyEmptySearchBlocked(expectedValidationText);
  }
);

// === TC_NURSERY_11_04: Cart badge updates to 10 items without opening the cart drawer ===
When(
  'the Nursery user adds {int} different Nursery products to the cart',
  async function (targetCount) {
    await getNurseryActions(this).addNurseryProductsToCart(targetCount);
  }
);

Then(
  'the Nursery cart badge should show {string} and the cart drawer should stay closed',
  async function (expectedCount) {
    await getNurseryActions(this).verifyCartBoundary(expectedCount);
  }
);

// === TC_NURSERY_11_05: Nursery landing page loads with correct title, heading, and products ===
When('the guest user loads the Nursery page freshly', async function () {
  await getNurseryActions(this).freshLoadNurseryPage();
});

Then(
  'the Nursery page title and heading should contain {string} with products and no asset errors',
  async function (expectedWord) {
    await getNurseryActions(this).verifyNurseryLandingIdentity(expectedWord);
  }
);

// === TC_NURSERY_11_06: Browse Nursery sub-topics ===
When('the guest user opens the Nursery sub-topic {string}', async function (topic) {
  await getNurseryActions(this).openSubTopicRoute(topic);
});

Then(
  'the Nursery sub-topic {string} should load with status 200 and products without 403 errors',
  async function (topic) {
    await getNurseryActions(this).verifySubTopicLoaded(topic);
  }
);

// === TC_NURSERY_11_07: Search multiple Nursery keywords from a JSON file ===
When(
  'the Nursery user searches all keywords from JSON file {string}',
  async function (filePath) {
    await getNurseryActions(this).searchKeywordsFromJson(filePath);
  }
);

Then('every Nursery JSON keyword search should return status 200 with products', function () {
  getNurseryActions(this).verifyJsonKeywordResults();
});

// === TC_NURSERY_11_08: Search mixed Nursery keywords from a CSV file ===
When('the Nursery user searches all rows from CSV file {string}', async function (filePath) {
  await getNurseryActions(this).searchKeywordsFromCsv(filePath);
});

Then('every Nursery CSV keyword search should match its expected result behavior', function () {
  getNurseryActions(this).verifyCsvKeywordResults();
});
