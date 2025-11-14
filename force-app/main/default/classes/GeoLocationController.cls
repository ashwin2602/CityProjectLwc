/**
 * @author : Ashwin vora    
 * @version 1.0
 * @created         
 * @description     
 * This Apex controller integrates with the OpenCage Geocoding API to provide 
 * geolocation-related functionality. It exposes methods for:
 *   - Converting latitude/longitude coordinates to a human-readable address.
 *   - Fetching full geocoding data for a given query (city, address, etc.).
 *   - Retrieving search suggestions (autocomplete-like results) with limits.
 *
 * These apex class is used in dealerMapwithNewVersion component.
 * Test class - GeoLocationControllerTest.
 *
 * @changelog
 * Date changed: 
 * Changed By: 
 * Reason for change: 
 */
public with sharing class GeoLocationController {
  private static final String API_KEY = 'fc58cc03095549dab3fe976f9ed891c1'; // Replace with your key

  /**
     * Converts latitude and longitude coordinates into a formatted address.
     *
     * @param latitude   The latitude value.
     * @param longitude  The longitude value.
     * @return           A formatted address string, or 'No address found' if unavailable.
     * @throws AuraHandledException If the API call fails.
     */
  @AuraEnabled(cacheable=true)
  public static String getAddressFromCoordinates(
    Decimal latitude,
    Decimal longitude
  ) {
    String endpoint = 'https://api.opencagedata.com/geocode/v1/json';
    String url =
      endpoint +
      '?q=' +
      latitude +
      ',' +
      longitude +
      '&key=' +
      API_KEY;

    Http http = new Http();
    HttpRequest request = new HttpRequest();
    request.setEndpoint(url);
    request.setMethod('GET');

    HttpResponse response = http.send(request);
    if (response.getStatusCode() == 200) {
      Map<String, Object> jsonMap = (Map<String, Object>) JSON.deserializeUntyped(
        response.getBody()
      );
      List<Object> results = (List<Object>) jsonMap.get('results');
      if (!results.isEmpty()) {
        Map<String, Object> firstResult = (Map<String, Object>) results[0];
        return (String) firstResult.get('formatted');
      }
      return 'No address found';
    } else {
      throw new AuraHandledException(
        'Failed to fetch address from coordinates. Status: ' +
        response.getStatus()
      );
    }
  }

     /**
     * Fetches full geocoding JSON data for a given query string.
     *
     * @param q The query string (address, city, or landmark).
     * @return  JSON response string from the OpenCage API.
     * @throws  AuraHandledException If the API call fails.
     */
  @AuraEnabled
  public static String fetchLocationData(String q) {
    String endpoint = 'https://api.opencagedata.com/geocode/v1/json';
    String url =
      endpoint +
      '?q=' +
      EncodingUtil.urlEncode(q, 'UTF-8') +
      '&key=' +
      API_KEY;

    Http http = new Http();
    HttpRequest request = new HttpRequest();
    request.setEndpoint(url);
    request.setMethod('GET');

    HttpResponse response = http.send(request);
    if (response.getStatusCode() == 200) {
      return response.getBody();
    } else {
      throw new AuraHandledException('Failed to search geocode data.');
    }
  }

   /**
     * Retrieves a limited set of search suggestions for autocomplete functionality.
     *
     * @param q The query string (partial input, e.g., "New Del").
     * @return  JSON response string containing up to 5 suggestions.
     * @throws  AuraHandledException If the API call fails.
     */
  @AuraEnabled(cacheable=true)
  public static String getSearchSuggestions(String q) {
    String endpoint = 'https://api.opencagedata.com/geocode/v1/json';
    String url =
      endpoint +
      '?q=' +
      EncodingUtil.urlEncode(q, 'UTF-8') +
      '&key=fc58cc03095549dab3fe976f9ed891c1' +
      '&limit=5&no_annotations=1'; // Limit to 5 suggestions

    Http http = new Http();
    HttpRequest request = new HttpRequest();
    request.setEndpoint(url);
    request.setMethod('GET');

    HttpResponse response = http.send(request);
    if (response.getStatusCode() == 200) {
      return response.getBody();
    } else {
      throw new AuraHandledException(
        'Failed to fetch suggestions. Status: ' + response.getStatus()
      );
    }
  }
}