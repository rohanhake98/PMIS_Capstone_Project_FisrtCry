const { test } = require('@playwright/test');
const FirstCryLocationActions = require('../PageActions/FirstCryLocationActions');

test.describe('TS_LOCATION_PINCODE - FirstCry Location & Pincode POM Suite', () => {
  test.setTimeout(90000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_LOC_01_01 Verify Select Location trigger and Pincode modal UI', async ({ page }) => {
    const loc = new FirstCryLocationActions(page);
    await loc.openHomeForLocation();
    await loc.verifyStaticLocationModalUI();
  });

  test('TC_LOC_01_02 Set valid Pune pincode and verify persistence after reload', async ({
    page,
  }) => {
    const loc = new FirstCryLocationActions(page);
    await loc.openHomeForLocation();
    await loc.applyValidPincode('411048');
    await loc.reloadAndVerifyPincodePersists('411048');
  });

  test('TC_LOC_01_03 Reject invalid and malicious pincode inputs safely', async ({ page }) => {
    const loc = new FirstCryLocationActions(page);
    await loc.openHomeForLocation();
    await loc.verifyInvalidPincodesRejected([
      { value: 'abc!@#', useKeypress: true },
      { value: '000000', useKeypress: false },
      { value: '<script>alert(1)</script>', useKeypress: true },
    ]);
  });

  test('TC_LOC_01_04 Validate pincode character length limits 0, 5, 7, and 6 digits', async ({
    page,
  }) => {
    const loc = new FirstCryLocationActions(page);
    await loc.openHomeForLocation();
    await loc.verifyPincodeLengthBoundaries(['', '41104', '4110489'], '411048');
  });

  const metroPincodes = [
    { city: 'Mumbai', pincode: '400001' },
    { city: 'Delhi', pincode: '110001' },
    { city: 'Bengaluru', pincode: '560001' },
    { city: 'Chennai', pincode: '600001' },
  ];

  for (const metro of metroPincodes) {
    test(`TC_LOC_01_05 Verify serviceable Metro City pincode: ${metro.city} (${metro.pincode})`, async ({
      page,
    }) => {
      const loc = new FirstCryLocationActions(page);
      await loc.openHomeForLocation();
      await loc.applyValidPincode(metro.pincode);
      await loc.reloadAndVerifyPincodePersists(metro.pincode);
    });
  }

  test('TC_LOC_01_06 Whitespace pincode is rejected and closing modal preserves existing pincode', async ({
    page,
  }) => {
    const loc = new FirstCryLocationActions(page);
    await loc.openHomeForLocation();
    await loc.verifyWhitespaceAndClosePreservesPincode('411048', ['      ', ' 411048 ']);
  });
});
