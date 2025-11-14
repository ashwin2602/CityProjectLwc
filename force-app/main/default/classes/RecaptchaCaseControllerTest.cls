/**
* @author : Ashwin Vora     
* @version : 1.0
* @created date :
* description: - This is the test class for RecaptchaCaseController Apex class.
*  - Tests case creation with Google reCAPTCHA verification and file attachments.
*  - Validates contact creation, case priority based on offensive flag, and error handling.
*
* Changelog:
* Date changed:
* Changed By:
* Reason for change:  
*    
*/
@IsTest
public with sharing class RecaptchaCaseControllerTest {
   
    /**
     * Mock class to simulate Google reCAPTCHA API response
     */
    private class RecaptchaMock implements HttpCalloutMock {
        private Boolean success;

        RecaptchaMock(Boolean successFlag) {
            success = successFlag;
        }

        public HTTPResponse respond(HTTPRequest req) {
            HttpResponse res = new HttpResponse();
            res.setHeader('Content-Type', 'application/json');
            res.setStatusCode(200);
            res.setBody('{"success": ' + String.valueOf(success).toLowerCase() + '}');
            return res;
        }
    }

    @TestSetup
    static void setupData() {
        // Create a ContentDocument record to simulate an uploaded file
        ContentVersion cv = new ContentVersion(
            Title = 'TestFile',
            PathOnClient = 'TestFile.txt',
            VersionData = Blob.valueOf('Sample file content')
        );
        insert cv;

        // Query back the ContentDocumentId
        cv = [SELECT Id, ContentDocumentId FROM ContentVersion WHERE Id = :cv.Id];
    }

    /**
     * Test successful case creation with valid captcha
     */
    @IsTest
    static void testCreateCase_Success() {
        // Set mock response for successful captcha verification
        Test.setMock(HttpCalloutMock.class, new RecaptchaMock(true));

        ContentVersion cv = [SELECT ContentDocumentId FROM ContentVersion LIMIT 1];
        List<String> docIds = new List<String>{ cv.ContentDocumentId };

        Test.startTest();
        String result = RecaptchaCaseController.createCaseWithCaptcha(
            'John',
            'Doe',
            'john.doe@example.com',
            '9999999999',
            '123 Main St',
            'Garbage Issue',
            'Street garbage not collected',
            true,
            docIds,
            'dummyCaptchaToken'
        );
        Test.stopTest();

        System.assertEquals('SUCCESS', result, 'Expected case creation to succeed.');

        // Verify Case was created
        Case createdCase = [SELECT Id, ContactId, Priority, CityCRM__Offensive__c FROM Case LIMIT 1];
        System.assertNotEquals(null, createdCase.Id, 'Case should be inserted.');
        System.assertEquals(true, createdCase.CityCRM__Offensive__c, 'Offensive flag should match.');
        System.assertEquals('High', createdCase.Priority, 'Priority should be High when offensive.');

        // Verify ContentDocumentLink
        ContentDocumentLink link = [SELECT LinkedEntityId FROM ContentDocumentLink WHERE LinkedEntityId = :createdCase.Id LIMIT 1];
        System.assertEquals(createdCase.Id, link.LinkedEntityId, 'File should be linked to Case.');
    }

    /**
     * Test captcha verification failure
     */
    @IsTest
    static void testCaptchaFailure() {
        // Mock captcha failure
        Test.setMock(HttpCalloutMock.class, new RecaptchaMock(false));

        Test.startTest();
        String result = RecaptchaCaseController.createCaseWithCaptcha(
            'Jane',
            'Smith',
            'jane.smith@example.com',
            '8888888888',
            '456 Elm St',
            'Street Light',
            'Light not working',
            false,
            null,
            'invalidToken'
        );
        Test.stopTest();

        System.assertEquals('Captcha verification failed. Please try again.', result);
    }

    /**
     * Test when contact already exists
     */
    @IsTest
    static void testExistingContact() {
        // Mock successful captcha
        Test.setMock(HttpCalloutMock.class, new RecaptchaMock(true));

        // Create a contact manually
        Contact existing = new Contact(
            FirstName = 'Existing',
            LastName = 'User',
            Email = 'existing@example.com'
        );
        insert existing;

        Test.startTest();
        String result = RecaptchaCaseController.createCaseWithCaptcha(
            'Existing',
            'User',
            'existing@example.com',
            '7777777777',
            '789 Pine St',
            'Water Issue',
            'Water leakage problem',
            false,
            null,
            'validToken'
        );
        Test.stopTest();

        System.assertEquals('SUCCESS', result, 'Should succeed even if contact exists.');
        Case c = [SELECT Id, ContactId FROM Case WHERE ContactId = :existing.Id LIMIT 1];
        System.assertEquals(existing.Id, c.ContactId, 'Existing contact should be linked.');
    }

    /**
     * Test exception handling (simulate error inside method)
     */
    @IsTest
    static void testExceptionHandling() {
        // Mock successful captcha
        Test.setMock(HttpCalloutMock.class, new RecaptchaMock(true));

        Test.startTest();
        // Pass null email to cause an intentional error when inserting contact (missing required fields)
        String result = RecaptchaCaseController.createCaseWithCaptcha(
            null,
            null,
            null,
            '5555555555',
            null,
            null,
            null,
            false,
            null,
            'validToken'
        );
        Test.stopTest();

        System.assert(result.startsWith('Error creating case:'), 'Expected generic error message.');
    }
}