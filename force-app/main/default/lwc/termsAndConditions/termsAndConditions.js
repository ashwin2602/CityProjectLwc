/**
 * @file termsAndConditions.js
 * @description LWC component to display the Terms and Conditions page. 
 * It loads translated labels from custom labels and provides keyboard accessibility and navigation back to the Home page.
 */
import { LightningElement } from "lwc";
import { NavigationMixin } from "lightning/navigation";

import Terms_Conditions from "@salesforce/label/c.Terms_Conditions";
import Agreement_to_Terms from "@salesforce/label/c.Agreement_to_Terms";
import Use_of_the_Site from "@salesforce/label/c.Use_of_the_Site";
import User_Content from "@salesforce/label/c.User_Content";
import Intellectual_Property from "@salesforce/label/c.Intellectual_Property";
import Disclaimer_of_Warranties from "@salesforce/label/c.Disclaimer_of_Warranties";
import Limitation_of_Liability from "@salesforce/label/c.Limitation_of_Liability";
import Third_Party_Links_and_Services from "@salesforce/label/c.Third_Party_Links_and_Services";
import Modifications_to_Terms from "@salesforce/label/c.Modifications_to_Terms";
import Governing_Law_Dispute_Resolution from "@salesforce/label/c.Governing_Law_Dispute_Resolution";
import Contact_Information from "@salesforce/label/c.Contact_Information";
import Button_Back_to_Home from "@salesforce/label/c.Button_Back_to_Home";

export default class TermsAndConditions extends NavigationMixin(LightningElement) {
  
  /**
   * Description placeholder
   *
   * @type {{ Terms_Conditions: any; Agreement_to_Terms: any; Use_of_the_Site: any; User_Content: any; Intellectual_Property: any; Disclaimer_of_Warranties: any; Limitation_of_Liability: any; Third_Party_Links_and_Services: any; Modifications_to_Terms: any; Governing_Law_Dispute_Resolution: any; Contact_Information: any; Button...}
   */
  label = {
    Terms_Conditions,
    Agreement_to_Terms,
    Use_of_the_Site,
    User_Content,
    Intellectual_Property,
    Disclaimer_of_Warranties,
    Limitation_of_Liability,
    Third_Party_Links_and_Services,
    Modifications_to_Terms,
    Governing_Law_Dispute_Resolution,
    Contact_Information,
    Button_Back_to_Home
  };

  
  /**
   * @method handleKeydown
   * @description Handles keyboard interactions to make elements accessible with Enter or Space key.
   * @param {KeyboardEvent} event - The keyboard event triggered by user interaction.
   */
  handleKeydown(event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.target.click();
    }
  }

   /**
   * @method renderedCallback
   * @description Lifecycle hook executed after the component is rendered.
   * Focuses the first section title only once for better accessibility.
   */
  renderedCallback() {
    // Focus only once on load
    if (!this.hasFocused) {
      const sectionTitle = this.template.querySelector(".custom-section-title");
      if (sectionTitle) {
        sectionTitle.setAttribute("tabindex", "-1"); // Make it programmatically focusable
        sectionTitle.focus();
      }
      this.hasFocused = true;
    }
  }

  /**
   * @method navigateHome
   * @description Navigates the user back to the Home page using NavigationMixin.
   */

  navigateHome() {
    this[NavigationMixin.Navigate]({
      type: "comm__namedPage",
      attributes: {
        name: "Home" // adjust as needed
      }
    });
  }
}