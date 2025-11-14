/**
 * @description Lightning Web Component for displaying FAQs grouped by category.
 * It retrieves FAQs from an Apex controller, allows users to expand individual FAQs,
 * and toggle between "See All" and "Show Less" views per category.
 *
 * @author  Manasi Karlekar
 * @date 2025-11-06
 */

import { LightningElement, track } from 'lwc';
import getFAQsByCategory from '@salesforce/apex/FAQController.getFAQsByCategory';

//  Import custom labels for localization
import FAQ_TITLE from '@salesforce/label/c.FAQ_Title';
import SEE_ALL from '@salesforce/label/c.SEE_ALL';
import SEE_LESS from '@salesforce/label/c.SEE_LESS';

export default class FaqArticles extends LightningElement {
    /**
     * @type {Array}
     * @description Stores categories with their respective FAQs.
     */
    @track categories = [];

    /**
     * @type {Boolean}
     * @description Controls loading spinner visibility.
     */
    @track isLoading = true;

    /**
     * @description Grouped label constants for easy reference in template.
     */
    label = { 
        FAQ_TITLE,
        SEE_ALL,
        SEE_LESS
    };

    /**
     * @description Lifecycle hook that triggers once the component is inserted into the DOM.
     * It calls the method to load FAQs from the Apex controller.
     */
    connectedCallback() {
        this.loadFAQs();
    }

    /**
     * @description Fetches FAQs grouped by category from the Apex controller.
     * The data is transformed for UI usability — showing only the first 3 FAQs per category initially.
     */
    loadFAQs() {
        this.isLoading = true;
        getFAQsByCategory()
            .then(result => {
                // Transform result: create structured category objects with limited visible FAQs
                this.categories = Object.keys(result).map(cat => {
                    const faqs = result[cat].map(faq => ({
                        ...faq,
                        expanded: false, // Initially collapsed
                        iconName: 'utility:chevronright' // Icon for collapsed state
                    }));
                    return {
                        name: cat,
                        faqs,
                        showAll: false, // Initially show only 3 FAQs
                        toggleLabel: this.label.SEE_ALL,
                        visibleFaqs: faqs.slice(0, 3)
                    };
                });
            })
            .catch(error => {
                this.error = "Error loading FAQs: " + error.message;
                this.categories = [];
            })
            .finally(() => {
                this.isLoading = false;
            });
    }

    /**
     * @description Handles the expand/collapse action for an individual FAQ.
     * Only one FAQ per category can be expanded at a time.
     *
     * @param {Event} event - Click event from the FAQ header.
     */
    toggleFAQ(event) {
        const catName = event.currentTarget.dataset.category;
        const faqId = event.currentTarget.dataset.id;

        this.categories = this.categories.map(cat => {
            if (cat.name === catName) {
                const updatedFaqs = cat.faqs.map(faq => {
                    if (faq.Id === faqId) {
                        const expanded = !faq.expanded;
                        return {
                            ...faq,
                            expanded,
                            iconName: expanded ? 'utility:chevrondown' : 'utility:chevronright'
                        };
                    }
                    // Collapse all other FAQs in the same category
                    return { ...faq, expanded: false, iconName: 'utility:chevronright' };
                });

                return { 
                    ...cat, 
                    faqs: updatedFaqs, 
                    visibleFaqs: cat.showAll ? updatedFaqs : updatedFaqs.slice(0, 3)
                };
            }
            return cat;
        });
    }

    /**
     * @description Toggles between showing all FAQs and showing only the first three for a category.
     *
     * @param {Event} event - Click event from the "See All"/"Show Less" button.
     */
    handleSeeAll(event) {
        const categoryName = event.currentTarget.dataset.name;

        this.categories = this.categories.map(cat => {
            if (cat.name === categoryName) {
                const newShowAll = !cat.showAll;
                return {
                    ...cat,
                    showAll: newShowAll,
                    toggleLabel: newShowAll ? this.label.SEE_LESS : this.label.SEE_ALL,
                    visibleFaqs: newShowAll ? cat.faqs : cat.faqs.slice(0, 3)
                };
            }
            return cat;
        });
    }

    /**
     * @description Determines whether there are any categories to display.
     * Used for conditional rendering in the template.
     *
     * @returns {Boolean} True if categories exist, false otherwise.
     */
    get hasCategories() {
        return this.categories && this.categories.length > 0;
    }
}