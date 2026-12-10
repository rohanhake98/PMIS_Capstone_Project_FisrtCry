Feature: FirstCry Nursery Module Scenarios

  @TC_NURSERY_11_01 @Positive
  Scenario: TC_NURSERY_11_01 Guest searches for a valid Nursery product
    Given the guest user opens the Nursery page
    When the Nursery user searches for "baby crib"
    Then Nursery search results should load with title "Crib" and show products

  @TC_NURSERY_11_02 @Negative
  Scenario: TC_NURSERY_11_02 Garbage search shows fallback results without breaking the page
    Given the guest user opens the Nursery page
    When the Nursery user searches for "qqqzzz999!!!"
    Then Nursery fallback results should appear with status 200 and a working search box

  @TC_NURSERY_11_03 @Boundary
  Scenario: TC_NURSERY_11_03 Empty search shows a validation message and keeps the page
    Given the guest user opens the Nursery page
    When the Nursery user clears the search box and clicks the search icon
    Then the Nursery page should not reload and should show "Please enter"

  @TC_NURSERY_11_04 @Boundary
  Scenario: TC_NURSERY_11_04 Cart badge updates to 10 items without opening the cart drawer
    Given the guest user opens the Nursery page
    When the Nursery user adds 10 different Nursery products to the cart
    Then the Nursery cart badge should show "10" and the cart drawer should stay closed

  @TC_NURSERY_11_05 @Static
  Scenario: TC_NURSERY_11_05 Nursery landing page loads with correct title, heading, and products
    When the guest user loads the Nursery page freshly
    Then the Nursery page title and heading should contain "Nursery" with products and no asset errors

  @TC_NURSERY_11_06 @Parameterized
  Scenario Outline: TC_NURSERY_11_06 Browse Nursery sub-topics
    When the guest user opens the Nursery sub-topic "<topic>"
    Then the Nursery sub-topic "<topic>" should load with status 200 and products without 403 errors

    Examples:
      | topic    |
      | cribs    |
      | bedding  |
      | decor    |
      | lighting |

  @TC_NURSERY_11_07 @DataDrivenJSON
  Scenario: TC_NURSERY_11_07 Search multiple Nursery keywords from a JSON file
    When the Nursery user searches all keywords from JSON file "BDD/TestData/nursery_keywords.json"
    Then every Nursery JSON keyword search should return status 200 with products

  @TC_NURSERY_11_08 @DataDrivenCSV
  Scenario: TC_NURSERY_11_08 Search mixed Nursery keywords from a CSV file
    When the Nursery user searches all rows from CSV file "BDD/TestData/nursery_keywords.csv"
    Then every Nursery CSV keyword search should match its expected result behavior
