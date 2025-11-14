/**
 * @author Samiksha Dudhe
 * @version 1.0
        * @description
        * Apex controller to fetch cases related to the logged-in user.
        * Provides a method to retrieve cases for the current user's Contact record.
        *
        * Exposed Methods:
        *   - getMyCases(): Fetches all cases for the logged-in user's ContactId.
        *   - getCasesForContact(Id contactId): Helper method to fetch cases for a specific ContactId.
        *
        * Usage:
        *   This controller can be called from LWC, Aura components, or other Apex classes.
        *
        * @changelog
        * Date changed:
        * Changed By:
        * Reason for change:
 */
public with sharing class MyCaseController {

    /**
         * @description Fetches all Case records associated with the logged-in user's ContactId.
         *              Returns an empty list if the user has no Contact record.
         * @return List<Case> - List of Case records for the current user.
         * @AuraEnabled(cacheable=true) Exposed to Lightning components and cacheable for performance.
     */
    @AuraEnabled(cacheable=true)
    public static List<Case> getMyCases() {
        // Get ContactId for the logged-in user
        Id contactId = [SELECT ContactId FROM User WHERE Id = :UserInfo.getUserId()]
                        .ContactId;

        if (contactId == null) {
            return new List<Case>();
        }

        // Delegate to helper method for reusability and testing
        return getCasesForContact(contactId);
    }

    /**
     * @description Helper method to fetch Case records for a given ContactId.
     *              Marked @TestVisible so test classes can access it directly.
     * @param contactId Id - Contact Id to fetch cases for.
     * @return List<Case> - List of Case records associated with the ContactId, ordered by CreatedDate descending.
     */
    @TestVisible
    private static List<Case> getCasesForContact(Id contactId) {
        if (contactId == null) {
            return new List<Case>();
        }

        return [
            SELECT
                Id,
                CaseNumber,
                Status,
                Priority,
                Type,
                CityCRM__Address__c,
                CreatedDate
            FROM Case
            WHERE ContactId = :contactId
            ORDER BY CreatedDate DESC
        ];
    }
}