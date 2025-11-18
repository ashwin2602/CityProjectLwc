// public with sharing class AgentForceCreateCase {
    
//     /**
//      * Input structure for the invocable method.
//      */
//     public class CaseInput {
//         @InvocableVariable(required=true)
//         public String firstName;

//         @InvocableVariable(required=true)
//         public String lastName;

//         @InvocableVariable(required=true)
//         public String phone;

//         @InvocableVariable(required=true)
//         public String email;

//         @InvocableVariable(required=true)
//         public String description;

//         @InvocableVariable(required=true)
//         public String type;

//         // Added Address field for user input
//         @InvocableVariable(required=false)
//         public String address;
//     }

//     /**
//      * Output structure for returning created Case details.
//      */
//     public class CaseOutput {
//         @InvocableVariable
//         public String caseNumber;

//         @InvocableVariable
//         public String status;
//     }

//     /**
//      * Invocable method to create Case record based on Agentforce input.
//      */
//     @InvocableMethod(label='Create Case from Agentforce' description='Creates a new Case record using customer input.')
//     public static List<CaseOutput> createCase(List<CaseInput> inputs) {
//         List<CaseOutput> results = new List<CaseOutput>();
//         List<Case> casesToInsert = new List<Case>();

//         // Define valid issue types
//         Set<String> validTypes = new Set<String>{
//             'Parking Issue',
//             'Dumping Issue',
//             'Graphitti Issue',
//             'Street Light Issue',
//             'Water Supply Issue',
//             'Other Issue'
//         };

//         for (CaseInput input : inputs) {
//             String issueType = 'Other Issue';
//             if (input.type != null) {
//                 for (String valid : validTypes) {
//                     if (valid.toLowerCase() == input.type.toLowerCase()) {
//                         issueType = valid;
//                         break;
//                     }
//                 }
//             }

//             // Try to find existing contact (match by email if available)
//             Contact existingContact = null;
//             try {
//                 if (input.email != null) {
//                     existingContact = [
//                         SELECT Id FROM Contact 
//                         WHERE Email = :input.email 
//                         LIMIT 1
//                     ];
//                 } else {
//                     existingContact = [
//                         SELECT Id FROM Contact 
//                         WHERE FirstName = :input.firstName 
//                         AND LastName = :input.lastName 
//                         LIMIT 1
//                     ];
//                 }
//             } catch (Exception e) {
//                 // No contact found or query returned no rows
//             }

//             Id contactId;
//             if (existingContact != null) {
//                 contactId = existingContact.Id;
//             } else {
//                 Contact newContact = new Contact(
//                     FirstName = input.firstName,
//                     LastName = input.lastName,
//                     Phone = input.phone,
//                     Email = input.email
//                 );
//                 insert newContact;
//                 contactId = newContact.Id;
//             }

//             // Create Case record including Address
//             Case newCase = new Case(
//                 ContactId = contactId,
//                 Description = input.description,
//                 Type = issueType,
//                 Status = 'New',
//                 Origin = 'Agentforce',
//                 CityCRM__Address__c = input.address
//             );

//             casesToInsert.add(newCase);
//         }

//         // Insert all cases
//         insert casesToInsert;

//         // ✅ Re-query to get CaseNumber and Status
//         List<Case> createdCases = [
//             SELECT CaseNumber, Status 
//             FROM Case 
//             WHERE Id IN :casesToInsert
//         ];

//         // Prepare output list
//         for (Case created : createdCases) {
//             CaseOutput result = new CaseOutput();
//             result.caseNumber = created.CaseNumber;
//             result.status = created.Status;
//             results.add(result);
//         }

//         return results;
//     }
// }


public with sharing class AgentForceCreateCase {
    
    public class CaseInput {
        @InvocableVariable(required=false)
        public Id contactId;

        @InvocableVariable(required=false)
        public String firstName;

        @InvocableVariable(required=false)
        public String lastName;

        @InvocableVariable(required=false)
        public String phone;

        @InvocableVariable(required=false)
        public String email;

        @InvocableVariable(required=true)
        public String description;

        @InvocableVariable(required=true)
        public String type;

        @InvocableVariable(required=false)
        public String address;
    }

    public class CaseOutput {
        @InvocableVariable public String caseNumber;
        @InvocableVariable public String status;
    }

    @InvocableMethod( label='Create Case from Agentforce' description='Creates a new Case record using customer input.'
        
    )
    public static List<CaseOutput> createCase(List<CaseInput> inputs) {

        List<CaseOutput> results = new List<CaseOutput>();
        List<Case> casesToInsert = new List<Case>();

        Set<String> validTypes = new Set<String>{
            'Parking Issue','Dumping Issue','Graffiti Issue',
            'Street Light Issue','Water Supply Issue','Other Issues'
        };

        for (CaseInput input : inputs) {

            String issueType = 'Other Issues';
            if (input.type != null) {
                for (String valid : validTypes) {
                    if (valid.toLowerCase() == input.type.toLowerCase()) {
                        issueType = valid;
                        break;
                    }
                }
            }

            Id contactId;

            if (input.contactId != null) {
                contactId = input.contactId;
            } else {

                Contact existingContact = null;
                if (!String.isBlank(input.email)) {
                    try {
                        existingContact = [
                            SELECT Id FROM Contact
                            WHERE Email = :input.email
                            LIMIT 1
                        ];
                    } catch (Exception e) { }
                }

                if (existingContact != null) {
                    contactId = existingContact.Id;
                } else {
                    Contact newContact = new Contact(
                        FirstName = input.firstName,
                        LastName = input.lastName,
                        Phone = input.phone,
                        Email = input.email
                    );
                    insert newContact;
                    contactId = newContact.Id;
                }
            }

            Case newCase = new Case(
                ContactId = contactId,
                Description = input.description,
                Type = issueType,
                Status = 'New',
                Origin = 'Agentforce',
                CityCRM__Address__c = input.address
            );

            casesToInsert.add(newCase);
        }

        insert casesToInsert;

        List<Case> createdCases = [
            SELECT CaseNumber, Status
            FROM Case
            WHERE Id IN :casesToInsert
        ];

        for (Case c : createdCases) {
            CaseOutput o = new CaseOutput();
            o.caseNumber = c.CaseNumber;
            o.status = c.Status;
            results.add(o);
        }

        return results;
    }
}



