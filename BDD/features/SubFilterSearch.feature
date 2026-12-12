@TS_SUBFILTER_SEARCH
Feature: FirstCry Sidebar Filter Search Box Scenarios

  @TC_SUBF_09_01 @Positive
  Scenario: TC_SUBF_09_01 Exact brand match filters list and applies to grid
    Given the guest user opens the Bath listing for sidebar search
    When the user types "Babyhug" into the "Search By Brand" sidebar search box
    Then all visible options in "Search By Brand" should contain "Babyhug"
    When the user checks the "Babyhug" brand checkbox
    Then the product grid should update and display the "BRAND : Babyhug" filter chip

  @TC_SUBF_09_02 @Positive
  Scenario: TC_SUBF_09_02 Brand search supports lowercase and partial substring matching
    Given the guest user opens the Bath listing for sidebar search
    When the user types "cetaphil" into the "Search By Brand" sidebar search box
    Then all visible options in "Search By Brand" should contain "cetaphil"
    When the user types "baby" into the "Search By Brand" sidebar search box
    Then multiple visible options in "Search By Brand" should contain "baby"

  @TC_SUBF_09_03 @Negative
  Scenario: TC_SUBF_09_03 Non-existent brand term shows No exact matches found
    Given the guest user opens the Bath listing for sidebar search
    When the user types "zzzzz" into the "Search By Brand" sidebar search box
    Then the "Search By Brand" section should show 0 options and "No exact matches found"

  @TC_SUBF_09_04 @Negative
  Scenario: TC_SUBF_09_04 Special characters in brand search show graceful empty state
    Given the guest user opens the Bath listing for sidebar search
    When the user types "@@@###" into the "Search By Brand" sidebar search box
    Then the "Search By Brand" section should show 0 options and "No exact matches found"

  @TC_SUBF_09_05 @Boundary
  Scenario: TC_SUBF_09_05 Clearing brand search restores full list and 1-char filters immediately
    Given the guest user opens the Bath listing for sidebar search
    And the user types "zzzzz" into the "Search By Brand" sidebar search box
    Then clearing the brand search should restore the full list and typing "a" should filter immediately

  @TC_SUBF_09_06 @Static
  Scenario: TC_SUBF_09_06 All 3 nested sidebar search boxes render with exact placeholders
    Given the guest user opens the Bath listing for sidebar search
    Then all 3 sidebar search boxes "Search By Brand", "Search By Price", and "Search By Color" should be visible and enabled

  @TC_SUBF_09_07 @Parameterized
  Scenario Outline: TC_SUBF_09_07 Filter sidebar facet using its nested search box
    Given the guest user opens the Bath listing for sidebar search
    When the user types "<query>" into the "<placeholder>" sidebar search box
    Then at least 1 visible option in "<placeholder>" should contain "<expected_match>"

    Examples:
      | placeholder     | query   | expected_match |
      | Search By Brand | Babyhug | Babyhug        |
      | Search By Price | 250     | 250            |
      | Search By Color | Pink    | Pink           |

  @TC_SUBF_09_08 @DataDrivenJSON
  Scenario: TC_SUBF_09_08 Verify negative empty-state consistency across all 3 sidebar search boxes via JSON
    Given the guest user opens the Bath listing for sidebar search
    When the user runs negative sidebar searches from JSON file "BDD/TestData/subfilter_negative.json"
    Then every JSON sidebar entry should show "No exact matches found" and restore upon clearing

  @TC_SUBF_09_09 @DataDrivenCSV
  Scenario: TC_SUBF_09_09 Validate sidebar search match matrix from CSV
    Given the guest user opens the Bath listing for sidebar search
    When the user runs sidebar search matrix rows from CSV file "BDD/TestData/subfilter_matrix.csv"
    Then every CSV sidebar row should match its expected positive or negative outcome
