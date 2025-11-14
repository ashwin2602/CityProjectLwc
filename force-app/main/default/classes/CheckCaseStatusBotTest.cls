@IsTest
private class CheckCaseStatusBotTest {

    @IsTest
    static void testGetCaseStatus_ValidAndInvalidCases() {
        // Create a test case record
        Case testCase = new Case(
            Subject = 'Test Case',
            Status = 'New',
            Origin = 'Phone'
        );
        insert testCase;

        // Prepare input list
        List<CheckCaseStatusBot.CaseInput> inputList = new List<CheckCaseStatusBot.CaseInput>();

        // Valid case number input
        CheckCaseStatusBot.CaseInput validInput = new CheckCaseStatusBot.CaseInput();
        validInput.CaseNumber = testCase.CaseNumber;
        inputList.add(validInput);

        // Invalid (non-existent) case number input
        CheckCaseStatusBot.CaseInput invalidInput = new CheckCaseStatusBot.CaseInput();
        invalidInput.CaseNumber = '999999';
        inputList.add(invalidInput);

        // Call the method under test
        Test.startTest();
        List<CheckCaseStatusBot.CaseOutput> results = CheckCaseStatusBot.getCaseStatus(inputList);
        Test.stopTest();

        // Assertions for both cases
        System.assertEquals(2, results.size(), 'Expected 2 outputs');

        Boolean foundValid = false;
        Boolean foundInvalid = false;

        for (CheckCaseStatusBot.CaseOutput out : results) {
            if (out.CaseStatus == 'New') {
                foundValid = true;
            }
            if (out.CaseStatus == 'Case Not Found') {
                foundInvalid = true;
            }
        }

        System.assert(foundValid, 'Expected valid case status "New"');
        System.assert(foundInvalid, 'Expected "Case Not Found" for invalid case number');
    }

    @IsTest
    static void testGetCaseStatus_EmptyInput() {
        // Test with empty input list
        List<CheckCaseStatusBot.CaseInput> inputList = new List<CheckCaseStatusBot.CaseInput>();

        Test.startTest();
        List<CheckCaseStatusBot.CaseOutput> results = CheckCaseStatusBot.getCaseStatus(inputList);
        Test.stopTest();

        System.assertEquals(0, results.size(), 'Expected no results for empty input');
    }
}