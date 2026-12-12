const { expect } = require('@playwright/test');
const BaseLibrary = require('../BaseLibrary/BaseLibrary');
const FirstCryLocationPage = require('../PageObjects/FirstCryLocationPage');

/**
 * Page Actions for Location Selection & Pincode Validation (TS_LOCATION_PINCODE).
 */
class FirstCryLocationActions extends BaseLibrary {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.locPage = new FirstCryLocationPage(page);
    this.dialogTriggered = false;
  }

  /**
   * Open FirstCry home page in a fresh guest session and attach XSS dialog listener.
   */
  async openHomeForLocation() {
    this.dialogTriggered = false;
    this.page.on('dialog', async (dialog) => {
      this.dialogTriggered = true;
      await dialog.dismiss();
    });

    const response = await this.navigateTo(this.locPage.homeUrl);
    expect(response ? response.status() : null).toBe(200);
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    await this.locPage.locationTrigger.waitFor({ state: 'visible', timeout: 15000 });
  }

  /**
   * Open the "Choose your location" modal from the top-right header.
   */
  async openLocationModal() {
    await this.clickElement(this.locPage.locationTrigger);
    await this.locPage.locationModal.waitFor({ state: 'visible', timeout: 10000 });
  }

  /**
   * Click "Enter a pincode" inside the modal to reveal #nonlpincode and APPLY.
   */
  async revealPincodeInput() {
    if (await this.locPage.enterPincodeLink.isVisible().catch(() => false)) {
      await this.clickElement(this.locPage.enterPincodeLink);
    }
    await this.locPage.pincodeInput.waitFor({ state: 'visible', timeout: 10000 });
  }

  /**
   * Verify Static modal UI: title, sign-in option, Enter a pincode, input, APPLY, and close icon.
   */
  async verifyStaticLocationModalUI() {
    await expect(this.locPage.locationTrigger).toBeVisible();
    await this.openLocationModal();
    await expect(this.locPage.modalTitle).toContainText('Choose your location');
    await expect(this.locPage.signInAddressLink).toBeVisible();
    await expect(this.locPage.enterPincodeLink).toBeVisible();

    await this.revealPincodeInput();
    await expect(this.locPage.pincodeInput).toBeVisible();
    await expect(this.locPage.pincodeInput).toBeEnabled();
    await expect(this.locPage.applyButton).toBeVisible();
    await expect(this.locPage.closeModalIcon).toBeVisible();
  }

  /**
   * Enter a pincode string using fill or keystrokes and click APPLY.
   * @param {string} value
   * @param {boolean} [useKeypress=false]
   */
  async enterPincodeAndApply(value, useKeypress = false) {
    await this.revealPincodeInput();
    await this.locPage.pincodeInput.fill('');
    if (value) {
      if (useKeypress) {
        await this.locPage.pincodeInput.click();
        await this.locPage.pincodeInput.pressSequentially(value);
      } else {
        await this.locPage.pincodeInput.fill(value);
      }
    }
    await this.clickElement(this.locPage.applyButton);
  }

  /**
   * Apply a valid 6-digit pincode and verify modal closes and header updates.
   * @param {string} pincode
   */
  async applyValidPincode(pincode) {
    if (!(await this.locPage.locationModal.isVisible().catch(() => false))) {
      await this.openLocationModal();
    }
    await this.enterPincodeAndApply(pincode, false);
    await this.locPage.locationModal.waitFor({ state: 'hidden', timeout: 15000 });
    await expect
      .poll(async () => await this.getText(this.locPage.locationTrigger), { timeout: 15000 })
      .toContain(pincode);
  }

  /**
   * Reload page and verify the selected pincode persists in the header.
   * @param {string} pincode
   */
  async reloadAndVerifyPincodePersists(pincode) {
    const response = await this.reloadPage();
    expect(response ? response.status() : null).toBe(200);
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    await expect
      .poll(async () => await this.getText(this.locPage.locationTrigger), { timeout: 15000 })
      .toContain(pincode);
  }

  /**
   * Verify invalid/malicious pincode payloads are rejected with inline error and zero XSS dialogs.
   * @param {Array<{ value: string, useKeypress?: boolean }>} payloads
   */
  async verifyInvalidPincodesRejected(payloads) {
    await this.openLocationModal();
    for (const item of payloads) {
      await this.enterPincodeAndApply(item.value, Boolean(item.useKeypress));
      await expect(this.locPage.pincodeError).toBeVisible({ timeout: 10000 });
      expect(await this.getText(this.locPage.pincodeError)).toContain(
        'Please enter correct Pincode'
      );
      await expect(this.locPage.locationModal).toBeVisible();
    }
    expect(this.dialogTriggered).toBe(false);
  }

  /**
   * Verify boundary pincode lengths (0, 5, 7 rejected; 6 digits accepted).
   * @param {string[]} invalidLengths
   * @param {string} validSixDigit
   */
  async verifyPincodeLengthBoundaries(invalidLengths, validSixDigit) {
    await this.openLocationModal();
    for (const val of invalidLengths) {
      await this.enterPincodeAndApply(val, false);
      await expect(this.locPage.pincodeError).toBeVisible({ timeout: 10000 });
      expect(await this.getText(this.locPage.pincodeError)).toContain(
        'Please enter correct Pincode'
      );
      await expect(this.locPage.locationModal).toBeVisible();
    }
    await this.applyValidPincode(validSixDigit);
  }

  /**
   * Verify whitespace pincodes trigger error and closing via 'X' preserves the previous valid pincode.
   * @param {string} validBaselinePincode
   * @param {string[]} whitespaceInputs
   */
  async verifyWhitespaceAndClosePreservesPincode(validBaselinePincode, whitespaceInputs) {
    await this.applyValidPincode(validBaselinePincode);
    await this.openLocationModal();

    for (const wsInput of whitespaceInputs) {
      await this.enterPincodeAndApply(wsInput, false);
      await expect(this.locPage.pincodeError).toBeVisible({ timeout: 10000 });
      expect(await this.getText(this.locPage.pincodeError)).toContain(
        'Please enter correct Pincode'
      );
      await expect(this.locPage.locationModal).toBeVisible();
    }

    await this.clickElement(this.locPage.closeModalIcon);
    await this.locPage.locationModal.waitFor({ state: 'hidden', timeout: 10000 });
    expect(await this.getText(this.locPage.locationTrigger)).toContain(validBaselinePincode);
  }
}

module.exports = FirstCryLocationActions;
