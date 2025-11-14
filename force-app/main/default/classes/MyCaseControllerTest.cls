/**
 * @author Samiksha Dudhe
 * @version 1.0
 * @description
      * Test class for MyCaseController. 
      * Validates the behavior of the controller methods getMyCases() and getCasesForContact(Id).
      * Covers scenarios with:
      *   - Contacts having multiple Cases
      *   - Contacts having no Cases
      *   - Users without an associated ContactId
      *
      * Test methods ensure proper results are returned and edge cases are handled.
      *
      * @changelog
      * Date changed:
      * Changed By:
      * Reason for change:
 */
@IsTest
public class MyCaseControllerTest {

    /**
     * @description Helper method to create a Contact for testing.
     * @return Contact - Inserted Contact record.
     */
    private static Contact createContact() {
        Contact c = new Contact(
            FirstName = 'Tst',
            LastName = 'Contact' + String.valueOf(Math.abs(Crypto.getRandomInteger())),
            Email = 'test.contact.' + String.valueOf(System.currentTimeMillis()) + '@example.com'
        );
        insert c;
        return c;
    }

    /**
     * @description Helper method to create a Case for a given Contact.
     * @param c Contact - The Contact record to associate with the Case.
     * @param idx Integer - Index used to differentiate test Case data.
     * @return Case - Inserted Case record.
     */
    private static Case createCase(Contact c, Integer idx) {
        Case cs = new Case(
            Subject = 'Unit Test Case ' + idx,
            Status = 'New',
            Priority = 'Medium',
            Type = 'Inquiry',
            ContactId = c.Id,
            CityCRM__Address__c = 'Test City ' + idx
        );
        insert cs;
        return cs;
    }

    /**
     * @description Test getCasesForContact() when Contact has multiple Cases.
     * Ensures all inserted Cases are returned correctly.
     */
    @IsTest
    static void test_getCasesForContact_withCases() {
        Contact c = createContact();
        Case c1 = createCase(c, 1);
        Case c2 = createCase(c, 2);

        Test.startTest();
        List<Case> result = MyCaseController.getCasesForContact(c.Id);
        Test.stopTest();

        System.assertNotEquals(null, result, 'Result must not be null');
        System.assert(result.size() >= 2, 'Should return at least the two created cases');

        Set<Id> ids = new Set<Id>{ c1.Id, c2.Id };
        for (Case rc : result) {
            System.assert(ids.contains(rc.Id), 'Returned case must match inserted case');
        }
    }

    /**
     * @description Test getCasesForContact() when Contact has no Cases.
     * Ensures an empty list is returned instead of null.
     */
    @IsTest
    static void test_getCasesForContact_noCases() {
        Contact c = createContact();

        Test.startTest();
        List<Case> result = MyCaseController.getCasesForContact(c.Id);
        Test.stopTest();

        System.assertNotEquals(null, result, 'Result must not be null (can be empty list)');
        System.assertEquals(0, result.size(), 'Should return zero cases when none exist');
    }

    /**
     * @description Test getMyCases() for a user without an associated Contact.
     * Ensures the method returns an empty list instead of throwing an exception.
     */
    @IsTest
    static void test_getMyCases_userWithoutContact() {
        // Create a regular internal user with no ContactId
        Profile p = [
            SELECT Id
            FROM Profile
            WHERE Name LIKE '%Standard User%'
            LIMIT 1
        ];

        String uniq = String.valueOf(System.currentTimeMillis()) + String.valueOf(Math.abs(Crypto.getRandomInteger()));
        User u = new User(
            FirstName = 'NoContact',
            LastName = 'User',
            Email = 'nocontact.' + uniq + '@example.com',
            Username = 'nocontact.' + uniq + '@example.com',
            Alias = 'ncusr',
            TimeZoneSidKey = 'Asia/Kolkata',
            LocaleSidKey = 'en_US',
            EmailEncodingKey = 'UTF-8',
            LanguageLocaleKey = 'en_US',
            ProfileId = p.Id
            // intentionally no ContactId
        );
        insert u;

        // Run as this user to exercise contactId==null branch
        System.runAs(u) {
            Test.startTest();
            List<Case> res = MyCaseController.getMyCases();
            Test.stopTest();

            System.assertNotEquals(null, res, 'Result must not be null');
            System.assertEquals(0, res.size(), 'Should return zero cases when user has no ContactId');
        }
    }
}