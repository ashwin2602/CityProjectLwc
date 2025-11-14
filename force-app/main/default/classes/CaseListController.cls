/**
 * @author       : Manasi Karlekar
 * @version      : 1.0
 * @created      :
 * @description  :
 * This Apex controller retrieves Case records associated with the logged-in user's Contact.
 * It is primarily used to display a list of recent cases in the Lightning Web Component (LWC)
 * that shows user-specific support or service requests.
 *
 * Key features:
 *   - Retrieves recent cases related to the logged-in user’s Contact record.
 *   - Enforces sharing rules using "with sharing".
 *   - Supports configurable record limits (defaults to 10).
 *
 * Used in: CaseList LWC component.
 * Test class: CaseListControllerTest.
 *
 * @changelog
 * Date changed:
 * Changed By:
 * Reason for change:
 */
public with sharing class CaseListController {
  /**
   * @description
   * Retrieves a list of recent Case records associated with the current logged-in user's Contact.
   * If the user is not linked to a Contact, the method returns an empty list.
   *
   * @param limitSize  The maximum number of Case records to return. Defaults to 10 if null or invalid.
   * @return           A list of Case records related to the user's Contact.
   *
   * @example
   * // Example usage in LWC:
   * // @wire(getRecentCases, { limitSize: 5 }) cases;
   *
   * @throws AuraHandledException  If any unexpected error occurs during query execution.
   */

  @AuraEnabled(cacheable=true)
  public static List<Case> getRecentCases(Integer limitSize) {
    try {
      Integer lim = (limitSize == null || limitSize <= 0) ? 10 : limitSize;

      // Get current logged-in user with Contact reference
      User currentUser = [
        SELECT Id, ContactId
        FROM User
        WHERE Id = :UserInfo.getUserId()
        LIMIT 1
      ];

      // If user has no associated Contact, return an empty list
      if (currentUser.ContactId == null) {
        return new List<Case>();
      }

      // Fetch recent Case records linked to the user's Contact
      return [
        SELECT
          Id,
          CaseNumber,
          Subject,
          Status,
          Priority,
          Type,
          CreatedDate,
          Contact.Id,
          Contact.Name,
          Contact.Email,
          CityCRM__Address__c
        FROM Case
        WHERE ContactId = :currentUser.ContactId
        ORDER BY CreatedDate DESC
        LIMIT :lim
      ];
    } catch (Exception e) {
      throw new AuraHandledException(
        'Error fetching recent cases: ' + e.getMessage()
      );
    }
  }
}