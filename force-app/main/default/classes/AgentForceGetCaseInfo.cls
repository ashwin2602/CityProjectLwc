// public with sharing class AgentForceGetCaseInfo {
//     public class InputWrapper {
//         @InvocableVariable(required=true)
//         public String contactEmail;
//     }

//     public class OutputWrapper {
//         @InvocableVariable
//         public String CaseNumber;
        
//         @InvocableVariable
//         public String Subject;
        
//         @InvocableVariable
//         public String Status;
        
//         @InvocableVariable
//         public String Type;
        
//         @InvocableVariable
//         public String Description;
//     }

//     @InvocableMethod(label='Get Case Info By Email')
//     public static List<OutputWrapper> getCaseInfo(List<InputWrapper> inputs) {
//         List<OutputWrapper> results = new List<OutputWrapper>();
//         if (inputs.isEmpty() || String.isBlank(inputs[0].contactEmail)) return results;

//         List<Case> caseList = [
//             SELECT CaseNumber, Subject, Status, Type, Description 
//             FROM Case 
//             WHERE ContactEmail = :inputs[0].contactEmail 
//             LIMIT 5
//         ];

//         for (Case c : caseList) {
//             OutputWrapper o = new OutputWrapper();
//             o.CaseNumber = c.CaseNumber;
//             o.Subject = c.Subject;
//             o.Status = c.Status;
//             o.Type = c.Type;
//             o.Description = c.Description;
//             results.add(o);
//         }
//         return results;
//     }
// }


// /**
//  * @description Invocable Apex class to fetch up to 5 recent Case records related to a specific contact email.
//  *              It returns key details like Case Number, Subject, Status, Type, and Description.
//  * @author Ashwin Vora
//  * @date 2025-11-13
//  */
// public with sharing class AgentForceGetCaseInfo {

//     /**
//      * @description Wrapper class for input variables used by the invocable method.
//      */
//     public class InputWrapper {
//         /** Contact email to search for associated Case records. */
//         @InvocableVariable(required = true)
//         public String contactEmail;
//     }

//     /**
//      * @description Wrapper class for output variables returned by the invocable method.
//      */
//     public class OutputWrapper {
//         /** Case Number of the found Case. */
//         @InvocableVariable
//         public String CaseNumber;

//         /** Subject of the Case. */
//         @InvocableVariable
//         public String Subject;

//         /** Current status of the Case. */
//         @InvocableVariable
//         public String Status;

//         /** Type of the Case (if defined). */
//         @InvocableVariable
//         public String Type;

//         /** Description or details of the Case. */
//         @InvocableVariable
//         public String Description;
//     }

//     /**
//      * @description Invocable method that fetches up to 5 Case records related to a given contact email.
//      * @param inputs List of InputWrapper objects containing the contact email.
//      * @return List of OutputWrapper objects containing case details.
//      */
//     @InvocableMethod(label = 'Get Case Info By Email' description = 'Fetches up to 5 recent Case records by Contact Email')
//     public static List<OutputWrapper> getCaseInfo(List<InputWrapper> inputs) {
//         List<OutputWrapper> results = new List<OutputWrapper>();

//         // Validate input
//         if (inputs == null || inputs.isEmpty() || String.isBlank(inputs[0].contactEmail)) {
//             System.debug('⚠️ No email provided. Returning empty results.');
//             return results;
//         }

//         String email = inputs[0].contactEmail.trim();
//         System.debug('🔍 Searching Cases for contact email: ' + email);

//         // Query cases linked to the Contact having the specified email
//         List<Case> caseList = [
//             SELECT CaseNumber, Subject, Status, Type, Description
//             FROM Case
//             WHERE Contact.Email = :email
//             ORDER BY CreatedDate DESC
//             LIMIT 5
//         ];

//         System.debug('✅ Found ' + caseList.size() + ' Case(s) for email: ' + email);

//         // Map Case records to output structure
//         for (Case c : caseList) {
//             OutputWrapper o = new OutputWrapper();
//             o.CaseNumber = c.CaseNumber;
//             o.Subject = c.Subject;
//             o.Status = c.Status;
//             o.Type = c.Type;
//             o.Description = c.Description;
//             results.add(o);
//         }

//         return results;
//     }
// }


/**
 * @description Invocable Apex class to fetch up to 5 recent Case records related to a specific contact email.
 *              Returns key details like Case Number, Subject, Status, Type, and Description.
 *              This version supports Salesforce Flow and ensures multiple cases are returned correctly.
 * @author Ashwin Vora
 * @date 2025-11-13
 */
public with sharing class AgentForceGetCaseInfo {

    /**
     * @description Wrapper class for input variables used by the invocable method.
     */
    public class InputWrapper {
        /** Contact email to search for associated Case records. */
        @InvocableVariable(required = true)
        public String contactEmail;
    }

    /**
     * @description Wrapper class for output variables returned by the invocable method.
     */
    public class OutputWrapper {
        /** Case Number of the found Case. */
        @InvocableVariable
        public String CaseNumber;

        /** Subject of the Case. */
        @InvocableVariable
        public String Subject;

        /** Current Status of the Case. */
        @InvocableVariable
        public String Status;

        /** Type of the Case (if defined). */
        @InvocableVariable
        public String Type;

        /** Description or details of the Case. */
        @InvocableVariable
        public String Description;
    }

    /**
     * @description Invocable method that fetches up to 5 Case records related to a given contact email.
     * @param inputs List of InputWrapper objects containing the contact email.
     * @return List of lists of OutputWrapper objects (Flow compatible) containing case details.
     */
    @InvocableMethod(label = 'Get Case Info By Email' description = 'Fetches up to 5 recent Case records by Contact Email')
    public static List<List<OutputWrapper>> getCaseInfo(List<InputWrapper> inputs) {
        List<List<OutputWrapper>> outerList = new List<List<OutputWrapper>>();

        // Validate input
        if (inputs == null || inputs.isEmpty() || String.isBlank(inputs[0].contactEmail)) {
            System.debug('No contact email provided — returning empty result.');
            outerList.add(new List<OutputWrapper>());
            return outerList;
        }

        String email = inputs[0].contactEmail.trim();
        System.debug('Searching for Cases linked to email: ' + email);

        // Query both Contact.Email and ContactEmail to handle all scenarios
        List<Case> caseList = [
            SELECT CaseNumber, Subject, Status, Type, Description
            FROM Case
            WHERE Contact.Email = :email OR ContactEmail = :email
            ORDER BY CreatedDate DESC
            LIMIT 5
        ];

        System.debug('Found ' + caseList.size() + ' Case(s) for email: ' + email);

        // Map queried Case records to output wrapper
        List<OutputWrapper> results = new List<OutputWrapper>();
        for (Case c : caseList) {
            OutputWrapper o = new OutputWrapper();
            o.CaseNumber = c.CaseNumber;
            o.Subject = c.Subject;
            o.Status = c.Status;
            o.Type = c.Type;
            o.Description = c.Description;
            results.add(o);
        }

        outerList.add(results);
        return outerList;
    }
}


// public with sharing class AgentForceGetCaseInfo {

//     public class InputWrapper {
//         @InvocableVariable(required = false)
//         public Id contactId;

//         @InvocableVariable(required = false)
//         public String contactEmail;
//     }

//     public class OutputWrapper {
//         @InvocableVariable public String CaseNumber;
//         @InvocableVariable public String Subject;
//         @InvocableVariable public String Status;
//         @InvocableVariable public String Type;
//         @InvocableVariable public String Description;
//     }

//     @InvocableMethod(
//         label = 'Get Case Info' 
//         description = 'Fetches up to 5 recent Case records using ContactId or Email'
//     )
//     public static List<List<OutputWrapper>> getCaseInfo(List<InputWrapper> inputs) {

//         List<List<OutputWrapper>> outerList = new List<List<OutputWrapper>>();
//         List<OutputWrapper> results = new List<OutputWrapper>();

//         if (inputs == null || inputs.isEmpty()) {
//             outerList.add(results);
//             return outerList;
//         }

//         InputWrapper input = inputs[0];

//         // PRIORITY 1 — ContactId
//         if (input.contactId != null) {
//             System.debug('Searching Cases using ContactId: ' + input.contactId);

//             List<Case> caseList = [
//                 SELECT CaseNumber, Subject, Status, Type, Description 
//                 FROM Case 
//                 WHERE ContactId = :input.contactId
//                 ORDER BY CreatedDate DESC 
//                 LIMIT 5
//             ];

//             return buildResponse(caseList);
//         }

//         // PRIORITY 2 — Email
//         if (!String.isBlank(input.contactEmail)) {
//             String email = input.contactEmail.trim();
//             System.debug('Searching Cases using Email: ' + email);

//             List<Case> caseList = [
//                 SELECT CaseNumber, Subject, Status, Type, Description
//                 FROM Case
//                 WHERE Contact.Email = :email 
//                       OR ContactEmail = :email
//                 ORDER BY CreatedDate DESC 
//                 LIMIT 5
//             ];

//             return buildResponse(caseList);
//         }

//         System.debug('No ContactId or Email provided — returning empty.');
//         outerList.add(results);
//         return outerList;
//     }

//     private static List<List<OutputWrapper>> buildResponse(List<Case> caseList) {
//         List<List<OutputWrapper>> responseList = new List<List<OutputWrapper>>();
//         List<OutputWrapper> result = new List<OutputWrapper>();

//         for (Case c : caseList) {
//             OutputWrapper o = new OutputWrapper();
//             o.CaseNumber = c.CaseNumber;
//             o.Subject = c.Subject;
//             o.Status = c.Status;
//             o.Type = c.Type;
//             o.Description = c.Description;
//             result.add(o);
//         }

//         responseList.add(result);
//         return responseList;
//     }
// }
