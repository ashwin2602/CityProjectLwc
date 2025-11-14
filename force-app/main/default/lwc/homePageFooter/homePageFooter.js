/**
 * @description HomePageFooter component to display legal links and handle navigation.
 * @author Your Name
 * @date 2025-10-05
 */
import { LightningElement } from "lwc";
import { NavigationMixin } from "lightning/navigation";

import Legal from "@salesforce/label/c.Legal";
import Contact_Us from "@salesforce/label/c.Contact_Us";
import Privacy_Policy from "@salesforce/label/c.Privacy_Policy";
import Terms_Conditions from "@salesforce/label/c.Terms_Conditions";
import Accessibility_Statement from "@salesforce/label/c.Accessibility_Statement";
import Freedom_of_Information_Act from "@salesforce/label/c.Freedom_of_Information_Act";

export default class HomePageFooter extends NavigationMixin(LightningElement) {
  
  
  /**
   * Description placeholder
   *
   * @type {{ Legal: any; Contact_Us: any; Privacy_Policy: any; Terms_Conditions: any; Accessibility_Statement: any; Freedom_of_Information_Act: any; }}
   */
  label = {
    Legal,
    Contact_Us,
    Privacy_Policy,
    Terms_Conditions,
    Accessibility_Statement,
    Freedom_of_Information_Act
  };

  /**
   * Array of legal links with their labels and page names.
   *
   * @type {{ key: string; label: string; pageName: string; }[]}
   */
  legalLinks = [
    {
      key: "privacy",
      label: Privacy_Policy, //"Privacy Policy",
      pageName: "Privacy_Policy__c"
    },
    {
      key: "terms",
      label: Terms_Conditions, //"Terms & Conditions",
      pageName: "Terms_and_Conditions__c"
    },
    {
      key: "accessibility",
      label: Accessibility_Statement,
      pageName: "Accessibility_Statement__c"
    },
    {
      key: "foia",
      label: Freedom_of_Information_Act,
      pageName: "Freedom_of_Information_Act__c"
    }
  ];

  /**
   * Handle click on legal links and navigate to the corresponding page.
   *
   * @param {Event} event - The click event.
   * @type {void}
   */
  handleLegalClick(event) {
    event.preventDefault();
    const pageName = event.target.dataset.page;

    this[NavigationMixin.Navigate]({
      type: "comm__namedPage",
      attributes: {
        name: pageName
      }
    });
  }
}