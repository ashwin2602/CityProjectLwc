/**
* @author : Ashwin Vora     
* @version : 1.0
* @created date :
* description: - This Apex class is used in webToCase LWC component.
*  - Controller to handle creation of Cases from Lightning Web Component (LWC),
*  - with Google reCAPTCHA verification and optional file attachments.
*  - Supports creation of new Contacts if not existing and links uploaded documents to the Case.
*
* Changelog:
* Date changed:
* Changed By:
* Reason for change:  
*    
*/
public inherited sharing class RecaptchaCaseController {

    /**
     * Creates a Case with captcha validation.
     *
     * @param firstName       First name of the contact
     * @param lastName        Last name of the contact
     * @param email           Email of the contact
     * @param phone           Phone number of the contact
     * @param address         Address to store in the custom field CityCRM__Address__c
     * @param type            Case type (defaults to 'Other Issues' if blank)
     * @param description     Case description
     * @param isOffensive     Flag to mark case as offensive (affects priority)
     * @param documentIds     List of ContentDocument Ids to attach to case
     * @param captchaToken    Token from reCAPTCHA verification
     * @return String         'SUCCESS' if case created, else error message
     */

    @AuraEnabled
    public static String createCaseWithCaptcha(
        String firstName,
        String lastName,
        String email,
        String phone,
        String address,
        String type,
        String description,
        Boolean isOffensive,
        List<String> documentIds, // Add this parameter for uploaded document IDs
        String captchaToken
    ) {
        // Validate captcha
        Boolean captchaOk = validateRecaptcha(captchaToken);
        if (!captchaOk) {
            return 'Captcha verification failed. Please try again.';
        }

        // Prevent guest users from creating cases directly via API or LWC.
        if (UserInfo.getUserType() == 'Guest') {
        return 'Authentication required to create a case.';
        }

        try {
            // --- Contact lookup or creation ---
            Contact contact;

            List<Contact> contacts = new List<Contact>();
            if (String.isNotBlank(email)) {
                contacts = [SELECT Id FROM Contact WHERE Email = :email WITH SECURITY_ENFORCED LIMIT 1];
            }

            if (!contacts.isEmpty()) {
                contact = contacts[0];
            } else {
                contact = new Contact(
                    FirstName = firstName,
                    LastName = lastName,
                    Email = email,
                    Phone = phone
                );
                insert contact;
            }

            // --- Create Case ---
            Case c = new Case();
            c.SuppliedEmail = email;
            c.SuppliedPhone = phone;
            c.SuppliedName = firstName + ' ' + lastName;
            c.Type = String.isNotBlank(type) ? type : 'Other Issues';
            c.Description = String.isNotBlank(description) ? description : '';
            c.Priority = isOffensive ? 'High' : 'Medium';
            c.CityCRM__Offensive__c = isOffensive;
            c.CityCRM__Address__c = address;
            c.ContactId = contact.Id;  // Link case to contact

            // Apply Assignment Rules
            Database.DMLOptions dmlOpts = new Database.DMLOptions();
            dmlOpts.assignmentRuleHeader.useDefaultRule = true;
            dmlOpts.emailHeader.triggerUserEmail = true;
            dmlOpts.emailHeader.triggerAutoResponseEmail = true;
            dmlOpts.emailHeader.triggerOtherEmail = true;
            c.setOptions(dmlOpts);

            insert c;

            // --- Link already uploaded files to the case ---
            if (documentIds != null && !documentIds.isEmpty()) {
                for (String documentId : documentIds) {
                    createContentDocumentLink(documentId, c.Id);
                }
            }

            return 'SUCCESS';
        } catch (Exception ex) {
            return 'Error creating case: ' + ex.getMessage();
        }
    }

    /**
     * Creates a ContentDocumentLink to attach a file to a Case.
     *
     * @param documentId  Id of the ContentDocument to link
     * @param caseId      Id of the Case to link the document to
     */
    private static void createContentDocumentLink(String documentId, String caseId) {
        if (String.isBlank(documentId) || String.isBlank(caseId)) return;

        try {
            ContentDocumentLink cdl = new ContentDocumentLink();
            cdl.ContentDocumentId = documentId;
            cdl.LinkedEntityId = caseId;
            cdl.ShareType = 'V';
            cdl.Visibility = 'AllUsers';
            insert cdl;
        } catch (DmlException e) {
            System.debug('File linking failed: ' + e.getMessage());
        }
    }

    /**
     * Validates reCAPTCHA token using Google's reCAPTCHA API.
     *
     * @param token  Token received from reCAPTCHA in LWC
     * @return Boolean  True if captcha verification successful, else false
     */
    private static Boolean validateRecaptcha(String token) {
        String secretKey = '6Lcw2aMrAAAAAEtmrr58KXVIHxasmcEtM-2TsQgw';
        HttpRequest req = new HttpRequest();
        req.setEndpoint('https://www.google.com/recaptcha/api/siteverify');
        req.setMethod('POST');
        req.setBody('secret=' + secretKey + '&response=' + token);
        req.setHeader('Content-Type', 'application/x-www-form-urlencoded');

        Http http = new Http();
        HttpResponse res = http.send(req);

        if (res.getStatusCode() == 200) {
            Map<String, Object> result = (Map<String, Object>) JSON.deserializeUntyped(
                res.getBody()
            );
            return (Boolean) result.get('success');
        }
        return false;
    }
}