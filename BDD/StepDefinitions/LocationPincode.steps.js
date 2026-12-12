const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCryLocationActions = require('../../tests/PageActions/FirstCryLocationActions');

/**
 * Return the scenario-scoped FirstCryLocationActions instance.
 * @param {object} world
 * @returns {FirstCryLocationActions}
 */
function getLocationActions(world) {
  if (!world.locationActions) {
    world.locationActions = new FirstCryLocationActions(world.page);
  }
  return world.locationActions;
}

// === Shared Setup & Reusable Steps ===
Given('the guest user opens FirstCry home for location check', async function () {
  await getLocationActions(this).openHomeForLocation();
});

// Shared by TC_LOC_01_02 and TC_LOC_01_05
When('the user applies valid pincode {string}', async function (pincode) {
  await getLocationActions(this).applyValidPincode(pincode);
});

Then('the header should persist pincode {string} after reloading the page', async function (pincode) {
  await getLocationActions(this).reloadAndVerifyPincodePersists(pincode);
});

// === TC_LOC_01_01: Verify Select Location trigger and Pincode modal UI ===
Then('the location modal and pincode input controls should be visible and enabled', async function () {
  await getLocationActions(this).verifyStaticLocationModalUI();
});

// === TC_LOC_01_03: Reject invalid and malicious pincode inputs safely ===
Then(
  'invalid and XSS pincode inputs should show {string} without script execution',
  async function (_expectedMsg) {
    await getLocationActions(this).verifyInvalidPincodesRejected([
      { value: 'abc!@#', useKeypress: true },
      { value: '000000', useKeypress: false },
      { value: '<script>alert(1)</script>', useKeypress: true },
    ]);
  }
);

// === TC_LOC_01_04: Validate pincode character length limits 0, 5, 7, and 6 digits ===
Then(
  'pincode lengths 0, 5, and 7 should be rejected while 6-digit {string} is accepted',
  async function (validSixDigit) {
    await getLocationActions(this).verifyPincodeLengthBoundaries(
      ['', '41104', '4110489'],
      validSixDigit
    );
  }
);

// === TC_LOC_01_06: Whitespace pincode and closing modal preserves existing pincode ===
Then(
  'whitespace pincodes should fail validation and closing modal should keep {string}',
  async function (baselinePincode) {
    await getLocationActions(this).verifyWhitespaceAndClosePreservesPincode(baselinePincode, [
      '      ',
      ' 411048 ',
    ]);
  }
);
