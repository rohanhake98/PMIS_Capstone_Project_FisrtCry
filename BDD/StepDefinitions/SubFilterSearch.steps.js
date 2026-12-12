const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCrySubFilterActions = require('../../tests/PageActions/FirstCrySubFilterActions');

/**
 * Return the scenario-scoped FirstCrySubFilterActions instance.
 * @param {object} world
 * @returns {FirstCrySubFilterActions}
 */
function getSubFilterActions(world) {
  if (!world.subFilterActions) {
    world.subFilterActions = new FirstCrySubFilterActions(world.page);
  }
  return world.subFilterActions;
}

// === Shared Setup & Reusable Sidebar Search Steps ===
Given('the guest user opens the Bath listing for sidebar search', async function () {
  await getSubFilterActions(this).openBathForSubFilters();
});

// Shared by TC_SUBF_09_01, TC_SUBF_09_02, TC_SUBF_09_03, TC_SUBF_09_04, TC_SUBF_09_05, and TC_SUBF_09_07
When(
  'the user types {string} into the {string} sidebar search box',
  async function (query, placeholder) {
    await getSubFilterActions(this).typeInSidebarSearch(placeholder, query);
  }
);

// Shared by TC_SUBF_09_01 and TC_SUBF_09_02
Then(
  'all visible options in {string} should contain {string}',
  async function (placeholder, expectedMatch) {
    await getSubFilterActions(this).verifyFilteredOptionsMatch(placeholder, expectedMatch, 1);
  }
);

// Shared by TC_SUBF_09_03 and TC_SUBF_09_04
Then(
  'the {string} section should show 0 options and {string}',
  async function (placeholder, expectedMessage) {
    await getSubFilterActions(this).verifyNoMatchesState(placeholder, expectedMessage);
  }
);

// === TC_SUBF_09_01: Exact brand match filters list and applies to grid ===
When('the user checks the {string} brand checkbox', async function (brandName) {
  await getSubFilterActions(this).checkBrandCheckbox(brandName);
});

Then(
  'the product grid should update and display the {string} filter chip',
  async function (expectedChipText) {
    await getSubFilterActions(this).verifyBrandApplied(expectedChipText);
  }
);

// === TC_SUBF_09_02: Brand search supports lowercase and partial substring matching ===
Then(
  'multiple visible options in {string} should contain {string}',
  async function (placeholder, expectedMatch) {
    await getSubFilterActions(this).verifyFilteredOptionsMatch(placeholder, expectedMatch, 2);
  }
);

// === TC_SUBF_09_05: Clearing brand search restores full list and 1-char filters immediately ===
Then(
  'clearing the brand search should restore the full list and typing {string} should filter immediately',
  async function (_singleChar) {
    await getSubFilterActions(this).verifyEmptyRestoreAndSingleCharFilter();
  }
);

// === TC_SUBF_09_06: All 3 nested sidebar search boxes render with exact placeholders ===
Then(
  'all 3 sidebar search boxes {string}, {string}, and {string} should be visible and enabled',
  async function (ph1, ph2, ph3) {
    await getSubFilterActions(this).verifyStaticSidebarSearchBoxes([ph1, ph2, ph3]);
  }
);

// === TC_SUBF_09_07: Filter sidebar facet using its nested search box (Scenario Outline) ===
Then(
  'at least 1 visible option in {string} should contain {string}',
  async function (placeholder, expectedMatch) {
    await getSubFilterActions(this).verifyFilteredOptionsMatch(placeholder, expectedMatch, 1);
  }
);

// === TC_SUBF_09_08: Verify negative empty-state consistency across all 3 sidebar boxes via JSON ===
When(
  'the user runs negative sidebar searches from JSON file {string}',
  async function (filePath) {
    await getSubFilterActions(this).runNegativeJsonCases(filePath);
  }
);

Then(
  'every JSON sidebar entry should show {string} and restore upon clearing',
  function (_expectedMsg) {
    getSubFilterActions(this).verifyNegativeJsonResults();
  }
);

// === TC_SUBF_09_09: Validate sidebar search match matrix from CSV ===
When(
  'the user runs sidebar search matrix rows from CSV file {string}',
  async function (filePath) {
    await getSubFilterActions(this).runCsvMatrix(filePath);
  }
);

Then('every CSV sidebar row should match its expected positive or negative outcome', function () {
  getSubFilterActions(this).verifyCsvMatrixResults();
});
