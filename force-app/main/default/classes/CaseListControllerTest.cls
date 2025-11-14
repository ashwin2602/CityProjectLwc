/**
 * @description
 * Test class for CaseListController.
 * Validates that the getRecentCases() method executes successfully
 * and correctly retrieves Case records based on user–Contact association.
 *
 * @testCoverage
 * Covers:
 *  - CaseListController.getRecentCases(Integer)
 *  - Scenarios with and without associated Contact records.
 */
@IsTest
private with sharing class CaseListControllerTest {

    /**
     * @description
     * Test setup method to create all required test data, including:
     *  - Standard User with Account ownership
     *  - Account and related Contact
     *  - Multiple Case records for validation
     *
     * @precondition Standard Profile and UserRole must exist in the org.
     * @postcondition Inserts Account, Contact, and 15 Case records for test execution.
     *
     * @expectedResult Valid data is created and available for subsequent tests.
     */
    @TestSetup
    static void makeData() {
        UserRole testRole = [SELECT Id FROM UserRole WHERE Name = 'Standard User' OR Name != 'None' LIMIT 1];
        Profile standardProfile = [SELECT Id FROM Profile WHERE Name = 'Standard User' LIMIT 1];
        
        User accountOwner = new User(
            FirstName = 'Account',
            LastName = 'Owner',
            Email = 'account.owner@example.com',
            Username = 'account.owner@example.com',
            Alias = 'accown',
            TimeZoneSidKey = 'GMT',
            LocaleSidKey = 'en_US',
            EmailEncodingKey = 'UTF-8',
            LanguageLocaleKey = 'en_US',
            ProfileId = standardProfile.Id,
            UserRoleId = testRole.Id
        );
        insert accountOwner;

        System.runAs(accountOwner) {
            Account testAccount = new Account(Name = 'Test Account');
            insert testAccount;

            Contact testContact = new Contact(
                FirstName = 'Test',
                LastName = 'Contact',
                Email = 'test.contact@example.com',
                AccountId = testAccount.Id
            );
            insert testContact;

            List<Case> caseList = new List<Case>();
            for (Integer i = 0; i < 15; i++) {
                caseList.add(new Case(
                    Subject = 'Test Case ' + i,
                    Status = 'New',
                    Priority = 'Medium',
                    ContactId = testContact.Id,
                    CityCRM__Address__c = 'Test Address ' + i
                ));
            }
            insert caseList;
        }
    }

    /**
     * @description
     * Utility method to create a Customer Community User linked to a specified Contact.
     *
     * @param con The Contact record to associate with the new User.
     * @return    The created community User record.
     *
     * @expectedResult Returns a valid, inserted community User.
     */
    private static User createCommunityUser(Contact con) {
        Profile communityProfile = [SELECT Id FROM Profile WHERE Name = 'Customer Community User' LIMIT 1];
        
        User communityUser = new User(
            FirstName = con.FirstName,
            LastName = con.LastName,
            Email = con.Email,
            Username = 'community.user' + System.currentTimeMillis() + '@example.com',
            Alias = 'comusr',
            TimeZoneSidKey = 'GMT',
            LocaleSidKey = 'en_US',
            EmailEncodingKey = 'UTF-8',
            LanguageLocaleKey = 'en_US',
            ProfileId = communityProfile.Id,
            ContactId = con.Id
        );
        insert communityUser;
        return communityUser;
    }

    /**
     * @description
     * Tests getRecentCases() for a user who has an associated Contact.
     * Validates that the method retrieves the correct number of Case records.
     *
     * @precondition Contact and related Cases are already created in @TestSetup.
     * @postcondition Method should execute without exceptions and return a non-empty result.
     *
     * @expectedResult
     *  - The returned list is non-empty.
     *  - The number of records equals the limit specified.
     *  - Case data (Subject, Status, ContactId) are correctly populated.
     *
     * @example
     * List<Case> result = CaseListController.getRecentCases(5);
     * System.assertEquals(5, result.size());
     */
    @IsTest
    static void testGetRecentCases_WithContact() {
        Contact testContact = [SELECT Id, FirstName, LastName, Email FROM Contact LIMIT 1];
        User communityUser = createCommunityUser(testContact);

        Test.startTest();
        System.runAs(communityUser) {
            List<Case> result = CaseListController.getRecentCases(5);
            System.assertNotEquals(null, result, 'Returned list should not be null');
            System.assert(!result.isEmpty(), 'Cases should be returned for a user with contact');
            System.assertEquals(5, result.size(), 'Should return exactly 5 records');
            
            Case firstCase = result[0];
            System.assert(firstCase.Subject.startsWith('Test Case'), 'Subject should be correctly set');
            System.assertEquals('New', firstCase.Status, 'Status should match inserted value');
            System.assertEquals(testContact.Id, firstCase.Contact.Id, 'Contact association must be correct');
        }
        Test.stopTest();
    }

    /**
     * @description
     * Tests getRecentCases() for a user with no Contact association.
     * Ensures that the method gracefully handles this scenario and returns an empty list.
     *
     * @precondition Standard user created without a Contact link.
     * @postcondition Method executes successfully and returns an empty result set.
     *
     * @expectedResult
     * The returned list is empty; no unhandled exceptions are thrown.
     *
     * @example
     * List<Case> result = CaseListController.getRecentCases(10);
     * System.assertEquals(true, result.isEmpty());
     */
    @IsTest
    static void testGetRecentCases_NoContact() {
        Profile standardProfile = [SELECT Id FROM Profile WHERE Name = 'Standard User' LIMIT 1];
        User standardUser = new User(
            FirstName = 'NoContact',
            LastName = 'User',
            Email = 'nocontact@example.com',
            Username = 'nocontact.user' + System.currentTimeMillis() + '@example.com',
            Alias = 'nocont',
            TimeZoneSidKey = 'GMT',
            LocaleSidKey = 'en_US',
            EmailEncodingKey = 'UTF-8',
            LanguageLocaleKey = 'en_US',
            ProfileId = standardProfile.Id
        );
        insert standardUser;

        Test.startTest();
        System.runAs(standardUser) {
            List<Case> result = CaseListController.getRecentCases(10);
            System.assertEquals(true, result.isEmpty(), 'Should return empty list when user has no contact');
        }
        Test.stopTest();
    }

}