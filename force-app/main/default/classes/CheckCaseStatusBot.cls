public with sharing class CheckCaseStatusBot {
  public class CaseOutput {
    @InvocableVariable(required=true)
    public String CaseStatus;
  }
 
  public class CaseInput {
    @InvocableVariable(required=true)
    public String CaseNumber;
  }
 
  @InvocableMethod(
    label='Check Case Status'
    description='Returns the status of a case given its case number.'
  )
  public static List<CaseOutput> getCaseStatus(List<CaseInput> caseInputs) {
    Set<String> caseNumbers = new Set<String>();
    for (CaseInput CaseInp : caseInputs) {
      caseNumbers.add(CaseInp.CaseNumber);
    }
 
    //Get the order objets from the set of order numbers
    List<Case> cases = [
      SELECT Subject, Id, CaseNumber, Status
      FROM case
      WHERE CaseNumber IN :caseNumbers
    ];

//     List<Case> cases = [
//     SELECT Subject, Id, CaseNumber, Status
//     FROM Case
//     WHERE CaseNumber IN :caseNumbers
//     AND OwnerId = :UserInfo.getUserId()
//     LIMIT 100
// ];

 
    //Create a map to hold the order number and order status values
    Map<String, String> mapNameStatus = new Map<String, String>();
    if (cases.size() > 0) {
      for (case vCase : cases) {
        mapNameStatus.put(vCase.CaseNumber, vCase.Status);
      }
    }
 
    //Create the output list
    List<CaseOutput> caseOutputs = new List<CaseOutput>();
    for (CaseInput CaseInp : caseInputs) {
      CaseOutput caseOut = new CaseOutput();
      if (mapNameStatus.containsKey(CaseInp.CaseNumber)) {
        caseOut.CaseStatus = mapNameStatus.get(CaseInp.CaseNumber);
      } else {
        caseOut.CaseStatus = 'Case Not Found';
      }
      caseOutputs.add(caseOut);
    }
    return caseOutputs;
  }
}





// public with sharing class CheckCaseStatusBot {

//     // Inner class for output
//     public class CaseOutput {
//         @InvocableVariable(required=true)
//         public String CaseStatus;
//     }

//     //  Inner class for input
//     public class CaseInput {
//         @InvocableVariable(required=true)
//         public String CaseNumber;
//     }

//     /**
//      * Invocable method to check Case Status for logged-in user's Contact.
//      * Only returns cases linked to that user's Contact record.
//      */
//     @InvocableMethod(
//         label='Check Case Status'
//         description='Returns the Case Status for the logged-in community user based on their Case Number.'
//     )
//     public static List<CaseOutput> getCaseStatus(List<CaseInput> caseInputs) {

//         System.debug('Starting CheckCaseStatusBot.getCaseStatus...');

//         // Defensive check
//         if (caseInputs == null || caseInputs.isEmpty()) {
//             return new List<CaseOutput>();
//         }

//         // Extract Case Numbers (trimmed and non-null)
//         Set<String> caseNumbers = new Set<String>();
//         for (CaseInput ci : caseInputs) {
//             if (ci != null && ci.CaseNumber != null && ci.CaseNumber.trim() != '') {
//                 caseNumbers.add(ci.CaseNumber.trim());
//             }
//         }
//         System.debug('Case Numbers to check: ' + caseNumbers);

//         // Query current logged-in user and their Contact
//         User currentUser = [
//             SELECT Id, ContactId, Email
//             FROM User
//             WHERE Id = :UserInfo.getUserId()
//             LIMIT 1
//         ];
//         System.debug('Current User: ' + currentUser.Id + ', ContactId: ' + currentUser.ContactId);

//         Id contactId = currentUser.ContactId;

//         // Fallback: Try to find Contact by email if ContactId not linked
//         if (contactId == null && String.isNotBlank(currentUser.Email)) {
//             List<Contact> contacts = [
//                 SELECT Id
//                 FROM Contact
//                 WHERE Email = :currentUser.Email
//                 LIMIT 1
//             ];
//             if (!contacts.isEmpty()) {
//                 contactId = contacts[0].Id;
//                 System.debug('Fallback: Found Contact via Email: ' + contactId);
//             }
//         }

//         // No Contact found? Return 'Case Not Found' for all inputs
//         if (contactId == null) {
//             System.debug('No ContactId found for user. Returning Case Not Found.');
//             List<CaseOutput> outputs = new List<CaseOutput>();
//             for (CaseInput ci : caseInputs) {
//                 CaseOutput out = new CaseOutput();
//                 out.CaseStatus = 'Case Not Found';
//                 outputs.add(out);
//             }
//             return outputs;
//         }

//         // Query cases related to logged-in user's contact only
//         List<Case> caseList = [
//             SELECT CaseNumber, Status
//             FROM Case
//             WHERE ContactId = :contactId
//             AND CaseNumber IN :caseNumbers
//             LIMIT 100
//         ];
//         System.debug('Fetched ' + caseList.size() + ' cases for Contact: ' + contactId);

//         //  Map CaseNumber → Status
//         Map<String, String> caseStatusMap = new Map<String, String>();
//         for (Case c : caseList) {
//             caseStatusMap.put(c.CaseNumber, c.Status);
//         }

//         //  Build output
//         List<CaseOutput> results = new List<CaseOutput>();
//         for (CaseInput ci : caseInputs) {
//             CaseOutput out = new CaseOutput();
//             out.CaseStatus = caseStatusMap.containsKey(ci.CaseNumber)
//                 ? caseStatusMap.get(ci.CaseNumber)
//                 : 'Case Not Found';
//             results.add(out);
//         }

//         System.debug(' Final Output: ' + results);
//         return results;
//     }
// }



// public with sharing class CheckCaseStatusBot {
//     public class CaseOutput {
//         @InvocableVariable(required=true)
//         public String CaseStatus;
//     }

//     public class CaseInput {
//         @InvocableVariable(required=true)
//         public String CaseNumber;
//     }

//     @InvocableMethod(
//         label='Check Case Status'
//         description='Returns the status of a case given its case number for a community user.'
//     )
//     public static List<CaseOutput> getCaseStatus(List<CaseInput> caseInputs) {
//         System.debug('Starting getCaseStatus method');

//         // Collect case numbers
//         Set<String> caseNumbers = new Set<String>();
//         for (CaseInput ci : caseInputs) {
//             if (ci.CaseNumber != null) caseNumbers.add(ci.CaseNumber.trim());
//         }
//         System.debug('Case Numbers Input: ' + caseNumbers);

//         // Query current user
//         User currentUser = [
//             SELECT Id, ContactId, Email
//             FROM User
//             WHERE Id = :UserInfo.getUserId()
//             LIMIT 1
//         ];
//         System.debug('Current User Id: ' + currentUser.Id + ', ContactId: ' + currentUser.ContactId + ', Email: ' + currentUser.Email);

//         Id contactId = currentUser.ContactId;

//         // If ContactId not accessible or null, fallback to email
//         if (contactId == null) {
//             System.debug('No ContactId found for this user. Trying email fallback...');
//             List<Contact> contacts = [SELECT Id FROM Contact WHERE Email = :currentUser.Email LIMIT 1];
//             if (!contacts.isEmpty()) {
//                 contactId = contacts[0].Id;
//                 System.debug('Found Contact via Email: ' + contactId);
//             } else {
//                 System.debug('No contact found with email: ' + currentUser.Email);
//             }
//         }

//         List<CaseOutput> outputs = new List<CaseOutput>();

//         // If still no contact, return 'Case Not Found'
//         if (contactId == null) {
//             System.debug('Final fallback: No contact associated. Returning Case Not Found.');
//             for (CaseInput ci : caseInputs) {
//                 CaseOutput out = new CaseOutput();
//                 out.CaseStatus = 'Case Not Found';
//                 outputs.add(out);
//             }
//             return outputs;
//         }

//         // Fetch cases related to that contact
//         List<Case> cases = [
//             SELECT CaseNumber, Status
//             FROM Case
//             WHERE CaseNumber IN :caseNumbers
//             AND ContactId = :contactId
//         ];
//         System.debug('📋 Fetched Cases: ' + cases);

//         Map<String, String> caseStatusMap = new Map<String, String>();
//         for (Case c : cases) {
//             caseStatusMap.put(c.CaseNumber, c.Status);
//         }

//         for (CaseInput ci : caseInputs) {
//             CaseOutput out = new CaseOutput();
//             out.CaseStatus = caseStatusMap.containsKey(ci.CaseNumber) ? caseStatusMap.get(ci.CaseNumber) : 'Case Not Found';
//             outputs.add(out);
//         }

//         System.debug('Final Output: ' + outputs);
//         return outputs;
//     }
// }

// public with sharing class CheckCaseStatusBot {

//     // Output class
//     public class CaseOutput {
//         @InvocableVariable(required=true)
//         public String CaseStatus;
//     }

//     // Input class: now accepts ContactId from flow
//     public class CaseInput {
//         @InvocableVariable(required=true)
//         public String CaseNumber;

//         @InvocableVariable(required=true)
//         public Id ContactId; // Pass this from the flow
//     }

//     @InvocableMethod(
//         label='Check Case Status'
//         description='Returns the status of a case given its case number for a specific contact.'
//     )
//     public static List<CaseOutput> getCaseStatus(List<CaseInput> caseInputs) {

//         System.debug('🔍 Starting getCaseStatus with inputs: ' + caseInputs);

//         List<CaseOutput> outputs = new List<CaseOutput>();

//         // If input is empty, return immediately
//         if(caseInputs.isEmpty()) return outputs;

//         // Collect CaseNumbers
//         Set<String> caseNumbers = new Set<String>();
//         Id contactId = null;

//         for(CaseInput ci : caseInputs) {
//             if(ci.CaseNumber != null) caseNumbers.add(ci.CaseNumber.trim());
//             if(ci.ContactId != null) contactId = ci.ContactId; // assume all have same contact
//         }

//         if(contactId == null) {
//             System.debug('⚠️ ContactId not provided. Returning Case Not Found.');
//             for(CaseInput ci : caseInputs) {
//                 CaseOutput out = new CaseOutput();
//                 out.CaseStatus = 'Case Not Found';
//                 outputs.add(out);
//             }
//             return outputs;
//         }

//         System.debug('📌 ContactId used for query: ' + contactId);
//         System.debug('📌 CaseNumbers: ' + caseNumbers);

//         // Query Cases for the given ContactId
//         List<Case> cases = [
//             SELECT CaseNumber, Status
//             FROM Case
//             WHERE ContactId = :contactId
//             AND CaseNumber IN :caseNumbers
//         ];

//         Map<String, String> caseStatusMap = new Map<String, String>();
//         for(Case c : cases) {
//             caseStatusMap.put(c.CaseNumber, c.Status);
//         }

//         // Build output
//         for(CaseInput ci : caseInputs) {
//             CaseOutput out = new CaseOutput();
//             out.CaseStatus = caseStatusMap.containsKey(ci.CaseNumber) 
//                 ? caseStatusMap.get(ci.CaseNumber) 
//                 : 'Case Not Found';
//             outputs.add(out);
//         }

//         System.debug('✅ Final Output: ' + outputs);
//         return outputs;
//     }
// }