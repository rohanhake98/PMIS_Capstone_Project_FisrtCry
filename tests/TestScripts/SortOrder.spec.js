const { test } = require('@playwright/test');
const FirstCrySortActions = require('../PageActions/FirstCrySortActions');

test.describe('TS_SORT_ORDER - FirstCry Bath Sorting Accuracy POM Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_SORT_04_01 Sort products by Price Low To High in ascending order', async ({ page }) => {
    const sort = new FirstCrySortActions(page);
    await sort.openBathListing();
    await sort.selectSortOption('Price: Low To High');
    await sort.verifySortHashAndPrices('PriceLowToHigh', 'asc', 5);
  });

  test('TC_SORT_04_02 Toggle Price sort to High To Low in descending order', async ({ page }) => {
    const sort = new FirstCrySortActions(page);
    await sort.openBathListing();
    await sort.selectSortOption('Price: Low To High');
    await sort.selectSortOption('Price: High To Low');
    await sort.verifySortHashAndPrices('PriceHighToLow', 'desc', 5);
  });

  test('TC_SORT_04_03 Invalid sort hash does not crash the listing page', async ({ page }) => {
    const sort = new FirstCrySortActions(page);
    await sort.openInvalidSortListing();
    await sort.verifyInvalidSortFallback();
  });

  test('TC_SORT_04_04 Price sorting works accurately on a 3-item filtered set', async ({ page }) => {
    const sort = new FirstCrySortActions(page);
    await sort.openBathListing();
    await sort.applySidebarFilter('Babyhug');
    await sort.applySidebarFilter('Upto 10%');
    await sort.verifySmallSetSortBoundary(3);
  });

  test('TC_SORT_04_05 Verify default Sort by label and all 6 static dropdown options', async ({
    page,
  }) => {
    const sort = new FirstCrySortActions(page);
    await sort.openBathListing();
    await sort.verifyStaticDropdownIdentity([
      'New Arrivals',
      'Best Seller',
      'Discount',
      'Price',
      'Name',
      'Top Rated',
    ]);
  });

  const sortModes = [
    { label: 'Price: Low To High', hash: 'PriceLowToHigh' },
    { label: 'Price: High To Low', hash: 'PriceHighToLow' },
    { label: 'Discount', hash: 'HighestDiscount' },
    { label: 'New Arrivals', hash: 'NewArrivals' },
    { label: 'Top Rated', hash: 'Rating' },
  ];

  for (const mode of sortModes) {
    test(`TC_SORT_04_06 Apply Sort By option: ${mode.label}`, async ({ page }) => {
      const sort = new FirstCrySortActions(page);
      await sort.openBathListing();
      await sort.selectSortOption(mode.label);
      await sort.verifyHashAndCardsPresent(mode.hash);
    });
  }

  test('TC_SORT_04_07 Verify numerical sort rules from sort_modes.json', async ({ page }) => {
    const sort = new FirstCrySortActions(page);
    await sort.openBathListing();
    await sort.runSortModesFromJson('BDD/TestData/sort_modes.json');
    sort.verifyJsonSortModes();
  });

  test('TC_SORT_04_08 Verify sort order stays intact with sidebar filters from sort_filter_matrix.csv', async ({
    page,
  }) => {
    const sort = new FirstCrySortActions(page);
    await sort.runSortFilterMatrixFromCsv('BDD/TestData/sort_filter_matrix.csv');
    sort.verifyCsvSortFilterMatrix();
  });

  test('TC_SORT_04_09 Selected sort and active filters persist across browser Back', async ({
    page,
  }) => {
    const sort = new FirstCrySortActions(page);
    await sort.openBathListing();
    await sort.applySidebarFilter('Babyhug');
    await sort.applySidebarFilter('Upto 10%');
    await sort.selectSortOption('Price: High To Low');
    await sort.navigateHomeAndGoBack();
    await sort.verifyPersistedSortAndFilters('Price: High To Low', 3, 'desc');
  });
});
