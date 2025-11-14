/** @file 
 * LWC JavaScript file for Service Card component
 * This component represents a service card with an icon, title, description, and image.
 * It handles click and keyboard events to select a service.
 */
import { LightningElement, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class ServiceCard extends NavigationMixin(LightningElement) {
   /**
    * The name of the icon to display on the card.
    * @type {string}
    */
    @api iconName;
    /**
     * The title of the service.
     * @type {string}
     */
    @api title;
    /**
     * The description of the service.
     * @type {string}
     */
    @api description;
    /**
     * The URL of the service image.
     * @type {string}
     */
    @api imageUrl;
    /**
     * The value of the service.
     * @type {string}
     */
    @api value;

    /**
 * Handles click events on the service card.
 * Dispatches a 'serviceselect' event with the selected service value.
 */
  handleClick() {
    this.dispatchEvent(new CustomEvent('serviceselect', {
        detail: { service: this.value }  //works, matches Case Type
    }));
}

  /**
   * Handles keydown events for accessibility.
   * Triggers the click handler when Enter or Space is pressed.
   * @param {KeyboardEvent} event - The keyboard event object.
   */
handleKeyDown(event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            this.handleClick();
        }
      }


}