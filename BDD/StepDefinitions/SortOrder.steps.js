const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCrySortActions = require('../../tests/PageActions/FirstCrySortActions');

/**
 * Return the scenario-scoped FirstCrySortActions instance.
 * @param {object} world
 * @returns {FirstCrySortActions}
 */
function getSortActions(world) {
  if (!world.sortActions) {
    world.sortActions = new FirstCrySortActions(world.page);
  }
  return world.sortActions;
}

// === Shared Setup & Reusable Sort/Filter Actions ===
Given('I am on the FirstCry Bath listing page', async function () {
  await getSortActions(this).openBathListing();
});

// Shared by TC_SORT_04_01, TC_SORT_04_02, TC_SORT_04_06, and TC_SORT_04_09
When('I select {string} from the Sort by dropdown', async function (sortLabel) {
  await getSortActions(this).selectSortOption(sortLabel);
});

// Shared by TC_SORT_04_04 and TC_SORT_04_09
When('I apply sidebar filters {string} and {string}', async function (brand, discount) {
  const actions = getSortActions(this);
  await actions.applySidebarFilter(brand);
  await actions.applySidebarFilter(discount);
});

// === TC_SORT_04_01: Sort products by Price Low To High in ascending order ===
Then(
  'the URL hash should contain {string} and the top {int} prices should be ascending',
  async function (expectedHash, limit) {
    const hashParam = expectedHash.replace(/^sort=/, '');
    await getSortActions(this).verifySortHashAndPrices(hashParam, 'asc', limit);
  }
);

// === TC_SORT_04_02: Toggle Price sort to High To Low in descending order ===
Then(
  'the URL hash should contain {string} and the top {int} prices should be descending',
  async function (expectedHash, limit) {
    const hashParam = expectedHash.replace(/^sort=/, '');
    await getSortActions(this).verifySortHashAndPrices(hashParam, 'desc', limit);
  }
);

// === TC_SORT_04_03: Invalid sort hash does not crash the listing page ===
When('I open the Bath listing page with invalid sort hash', async function () {
  await getSortActions(this).openInvalidSortListing();
});

Then('the page should return status 200 and display products without errors', async function () {
  await getSortActions(this).verifyInvalidSortFallback();
});

// === TC_SORT_04_04: Price sorting works accurately on a 3-item filtered set ===
Then(
  'the {int} filtered products should sort cleanly in both ascending and descending price order',
  async function (expectedCount) {
    await getSortActions(this).verifySmallSetSortBoundary(expectedCount);
  }
);

// === TC_SORT_04_05: Verify default Sort by label and all 6 static dropdown options ===
Then('the Sort by dropdown should show all 6 expected static options', async function () {
  await getSortActions(this).verifyStaticDropdownIdentity([
    'New Arrivals',
    'Best Seller',
    'Discount',
    'Price',
    'Name',
    'Top Rated',
  ]);
});

// === TC_SORT_04_06: Apply each Sort By option (Scenario Outline) ===
Then(
  'the URL hash contains {string} and at least 1 product card is displayed',
  async function (expectedHash) {
    const hashParam = expectedHash.replace(/^sort=/, '');
    await getSortActions(this).verifyHashAndCardsPresent(hashParam);
  }
);

// === TC_SORT_04_07: Verify numerical sort rules from JSON fixture ===
When('I run all sort modes from JSON file {string}', async function (filePath) {
  await getSortActions(this).runSortModesFromJson(filePath);
});

Then(
  'every JSON sort mode should match its expected numerical order without errors',
  function () {
    getSortActions(this).verifyJsonSortModes();
  }
);

// === TC_SORT_04_08: Verify sort order stays intact with sidebar filters from CSV ===
When('I run all sort and filter rows from CSV file {string}', async function (filePath) {
  await getSortActions(this).runSortFilterMatrixFromCsv(filePath);
});

Then('every CSV row should keep the active sort and expected price order', function () {
  getSortActions(this).verifyCsvSortFilterMatrix();
});

// === TC_SORT_04_09: Selected sort and active filters persist across browser Back ===
When('I navigate to the homepage and go back', async function () {
  await getSortActions(this).navigateHomeAndGoBack();
});

Then(
  'the sort label {string} and {int} filtered items should remain in descending order',
  async function (expectedSortLabel, expectedCount) {
    await getSortActions(this).verifyPersistedSortAndFilters(
      expectedSortLabel,
      expectedCount,
      'desc'
    );
  }
);
