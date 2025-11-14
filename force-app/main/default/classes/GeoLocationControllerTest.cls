@IsTest
public class GeoLocationControllerTest {
    
    // ---------- Mock Class ----------
    private class GeoMock implements HttpCalloutMock {
        private Integer statusCode;
        private String responseBody;

        GeoMock(Integer code, String body) {
            statusCode = code;
            responseBody = body;
        }

        public HTTPResponse respond(HTTPRequest req) {
            HttpResponse res = new HttpResponse();
            res.setHeader('Content-Type', 'application/json');
            res.setStatusCode(statusCode);
            res.setBody(responseBody);
            return res;
        }
    }

    // ---------- Test getAddressFromCoordinates ----------
    @IsTest
    static void testGetAddressSuccess() {
        // Mock response with formatted address
        String mockBody = '{"results":[{"formatted":"Test Address, City"}]}';
        Test.setMock(HttpCalloutMock.class, new GeoMock(200, mockBody));

        Test.startTest();
        String address = GeoLocationController.getAddressFromCoordinates(12.34, 56.78);
        Test.stopTest();

        System.assertEquals('Test Address, City', address, 'Should return formatted address');
    }

    @IsTest
    static void testGetAddressNoResults() {
        // Mock empty results
        String mockBody = '{"results": []}';
        Test.setMock(HttpCalloutMock.class, new GeoMock(200, mockBody));

        Test.startTest();
        String address = GeoLocationController.getAddressFromCoordinates(0, 0);
        Test.stopTest();

        System.assertEquals('No address found', address, 'Should return No address found');
    }

   

    // ---------- Test fetchLocationData ----------
    @IsTest
    static void testFetchLocationDataSuccess() {
        String mockBody = '{"results":[{"formatted":"Search Address"}]}';
        Test.setMock(HttpCalloutMock.class, new GeoMock(200, mockBody));

        Test.startTest();
        String response = GeoLocationController.fetchLocationData('Delhi');
        Test.stopTest();

        System.assert(response.contains('Search Address'), 'Should contain address in response');
    }

  

    // ---------- Test getSearchSuggestions ----------
    @IsTest
    static void testGetSearchSuggestionsSuccess() {
        String mockBody = '{"results":[{"formatted":"Suggestion 1"},{"formatted":"Suggestion 2"}]}';
        Test.setMock(HttpCalloutMock.class, new GeoMock(200, mockBody));

        Test.startTest();
        String suggestions = GeoLocationController.getSearchSuggestions('Mumbai');
        Test.stopTest();

        System.assert(suggestions.contains('Suggestion 1'), 'Should return suggestion results');
    }
    



  
}