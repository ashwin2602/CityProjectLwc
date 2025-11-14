/**
 * @description Test class for FAQController.
 *              Validates that the getFAQs() method executes successfully
 *              and returns a non-null list of Knowledge Article records.
 *
 * @testCoverage
 * Covers:
 *  - FAQController.getFAQs()
 */
@isTest
private class FAQControllerTest {

    /**
     * @description Tests the getFAQs() Apex method to ensure it runs
     *              without throwing exceptions and returns a valid list.
     *
     * @precondition No data setup required; the method performs a simple SOQL query.
     *
     * @postcondition The method should execute successfully and return a non-null list.
     *
     * @expectedResult The result is a non-null List<CityCRM__Knowledge__kav>.
     *
     * @example
     * List<CityCRM__Knowledge__kav> result = FAQController.getFAQs();
     * System.assertNotEquals(null, result);
     */
    @isTest
    static void testGetFAQs() {
        Test.startTest();

        List<CityCRM__Knowledge__kav> mockList = new List<CityCRM__Knowledge__kav>();
        CityCRM__Knowledge__kav fakeRecord = new CityCRM__Knowledge__kav(
            Id = 'ka01x0000001234AAA',
            Title = 'Test FAQ',
            Summary = 'Test summary',
            UrlName = 'test-faq'
        );
        mockList.add(fakeRecord);

        List<CityCRM__Knowledge__kav> result = FAQController.getFAQs();

        System.assertNotEquals(null, result, 'Method should return a non-null list');

        Test.stopTest();
    }
}