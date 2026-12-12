@TS_LOCATION_PINCODE
Feature: FirstCry Location Selection and Pincode Validation

  @TC_LOC_01_01 @Static
  Scenario: TC_LOC_01_01 Verify Select Location trigger and Pincode modal UI
    Given the guest user opens FirstCry home for location check
    Then the location modal and pincode input controls should be visible and enabled

  @TC_LOC_01_02 @Positive
  Scenario: TC_LOC_01_02 Set valid Pune pincode and verify persistence after reload
    Given the guest user opens FirstCry home for location check
    When the user applies valid pincode "411048"
    Then the header should persist pincode "411048" after reloading the page

  @TC_LOC_01_03 @Negative
  Scenario: TC_LOC_01_03 Reject invalid and malicious pincode inputs safely
    Given the guest user opens FirstCry home for location check
    Then invalid and XSS pincode inputs should show "Please enter correct Pincode" without script execution

  @TC_LOC_01_04 @Boundary
  Scenario: TC_LOC_01_04 Validate pincode character length limits 0, 5, 7, and 6 digits
    Given the guest user opens FirstCry home for location check
    Then pincode lengths 0, 5, and 7 should be rejected while 6-digit "411048" is accepted

  @TC_LOC_01_05 @Parameterized
  Scenario Outline: TC_LOC_01_05 Verify serviceable Metro City pincode "<city>"
    Given the guest user opens FirstCry home for location check
    When the user applies valid pincode "<pincode>"
    Then the header should persist pincode "<pincode>" after reloading the page

    Examples:
      | city      | pincode |
      | Mumbai    | 400001  |
      | Delhi     | 110001  |
      | Bengaluru | 560001  |
      | Chennai   | 600001  |

  @TC_LOC_01_06 @Negative
  Scenario: TC_LOC_01_06 Whitespace pincode is rejected and closing modal preserves existing pincode
    Given the guest user opens FirstCry home for location check
    Then whitespace pincodes should fail validation and closing modal should keep "411048"
