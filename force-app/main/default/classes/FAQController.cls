/**
 * @author : Manasi Karlekar
 * @version 1.3
 * @description
 * Fetches published FAQs grouped by translated Category__c
 * and filtered by user language.
 */
public without sharing class FAQController {

    @AuraEnabled(cacheable=true)
    public static Map<String, List<CityCRM__Knowledge__kav>> getFAQsByCategory() {
        String userLang = UserInfo.getLanguage();
        if (String.isBlank(userLang)) userLang = 'en_US';

        // Fetch published Knowledge articles
        List<CityCRM__Knowledge__kav> articles = [
            SELECT Id, Title, Summary, UrlName, Category__c
            FROM CityCRM__Knowledge__kav
            WHERE PublishStatus = 'Online'
            AND Language = :userLang
            AND Category__c != null
            ORDER BY Category__c, CreatedDate DESC
        ];

        // Get picklist metadata for Category__c
        Map<String, String> categoryTranslations = new Map<String, String>();
        Schema.DescribeFieldResult fieldDesc = CityCRM__Knowledge__kav.Category__c.getDescribe();
        for (Schema.PicklistEntry entry : fieldDesc.getPicklistValues()) {
            // getLabel() here returns the translated label from Translation Workbench
            categoryTranslations.put(entry.getValue(), entry.getLabel());
        }

        //Group by translated category label
        Map<String, List<CityCRM__Knowledge__kav>> groupedFAQs = new Map<String, List<CityCRM__Knowledge__kav>>();

        for (CityCRM__Knowledge__kav art : articles) {
            String translatedCategory = categoryTranslations.get(art.Category__c);

            if (String.isBlank(translatedCategory)) {
                translatedCategory = art.Category__c; // fallback
            }

            if (!groupedFAQs.containsKey(translatedCategory)) {
                groupedFAQs.put(translatedCategory, new List<CityCRM__Knowledge__kav>());
            }
            groupedFAQs.get(translatedCategory).add(art);
        }

        return groupedFAQs;
    }
}