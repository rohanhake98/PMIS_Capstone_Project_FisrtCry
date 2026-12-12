const { test } = require('@playwright/test');
const FirstCrySubFilterActions = require('../PageActions/FirstCrySubFilterActions');

test.describe('TS_SUBFILTER_SEARCH - FirstCry Sidebar Filter Search POM Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_SUBF_09_01 Exact brand match filters list and applies to grid', async ({ page }) => {
    const subFilter = new FirstCrySubFilterActions(page);
    await subFilter.openBathForSubFilters();
    await subFilter.typeInSidebarSearch('Search By Brand', 'Babyhug');
    await subFilter.verifyFilteredOptionsMatch('Search By Brand', 'Babyhug', 1);
    await subFilter.checkBrandCheckbox('Babyhug');
    await subFilter.verifyBrandApplied('BRAND : Babyhug');
  });

  test('TC_SUBF_09_02 Brand search supports lowercase and partial substring matching', async ({
    page,
  }) => {
    const subFilter = new FirstCrySubFilterActions(page);
    await subFilter.openBathForSubFilters();
    await subFilter.typeInSidebarSearch('Search By Brand', 'cetaphil');
    await subFilter.verifyFilteredOptionsMatch('Search By Brand', 'cetaphil', 1);
    await subFilter.typeInSidebarSearch('Search By Brand', 'baby');
    await subFilter.verifyFilteredOptionsMatch('Search By Brand', 'baby', 2);
  });

  test('TC_SUBF_09_03 Non-existent brand term shows No exact matches found', async ({ page }) => {
    const subFilter = new FirstCrySubFilterActions(page);
    await subFilter.openBathForSubFilters();
    await subFilter.typeInSidebarSearch('Search By Brand', 'zzzzz');
    await subFilter.verifyNoMatchesState('Search By Brand', 'No exact matches found');
  });

  test('TC_SUBF_09_04 Special characters in brand search show graceful empty state', async ({
    page,
  }) => {
    const subFilter = new FirstCrySubFilterActions(page);
    await subFilter.openBathForSubFilters();
    await subFilter.typeInSidebarSearch('Search By Brand', '@@@###');
    await subFilter.verifyNoMatchesState('Search By Brand', 'No exact matches found');
  });

  test('TC_SUBF_09_05 Clearing brand search restores full list and 1-char filters immediately', async ({
    page,
  }) => {
    const subFilter = new FirstCrySubFilterActions(page);
    await subFilter.openBathForSubFilters();
    await subFilter.typeInSidebarSearch('Search By Brand', 'zzzzz');
    await subFilter.verifyEmptyRestoreAndSingleCharFilter();
  });

  test('TC_SUBF_09_06 All 3 nested sidebar search boxes render with exact placeholders', async ({
    page,
  }) => {
    const subFilter = new FirstCrySubFilterActions(page);
    await subFilter.openBathForSubFilters();
    await subFilter.verifyStaticSidebarSearchBoxes([
      'Search By Brand',
      'Search By Price',
      'Search By Color',
    ]);
  });

  const facetQueries = [
    { placeholder: 'Search By Brand', query: 'Babyhug', expectedMatch: 'Babyhug' },
    { placeholder: 'Search By Price', query: '250', expectedMatch: '250' },
    { placeholder: 'Search By Color', query: 'Pink', expectedMatch: 'Pink' },
  ];

  for (const facet of facetQueries) {
    test(`TC_SUBF_09_07 Filter sidebar facet: ${facet.placeholder}`, async ({ page }) => {
      const subFilter = new FirstCrySubFilterActions(page);
      await subFilter.openBathForSubFilters();
      await subFilter.typeInSidebarSearch(facet.placeholder, facet.query);
      await subFilter.verifyFilteredOptionsMatch(facet.placeholder, facet.expectedMatch, 1);
    });
  }

  test('TC_SUBF_09_08 Verify negative empty-state consistency across all 3 sidebar boxes via JSON', async ({
    page,
  }) => {
    const subFilter = new FirstCrySubFilterActions(page);
    await subFilter.openBathForSubFilters();
    await subFilter.runNegativeJsonCases('BDD/TestData/subfilter_negative.json');
    subFilter.verifyNegativeJsonResults();
  });

  test('TC_SUBF_09_09 Validate sidebar search match matrix from subfilter_matrix.csv', async ({
    page,
  }) => {
    const subFilter = new FirstCrySubFilterActions(page);
    await subFilter.openBathForSubFilters();
    await subFilter.runCsvMatrix('BDD/TestData/subfilter_matrix.csv');
    subFilter.verifyCsvMatrixResults();
  });
});
