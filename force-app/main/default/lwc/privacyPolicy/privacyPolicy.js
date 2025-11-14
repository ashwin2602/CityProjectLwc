/**
 * @file PrivacyPolicy.js
 * @description Lightning Web Component representing the Privacy Policy page.
 * It displays privacy-related content using custom labels and includes navigation
 * support back to the Home page. Also ensures accessibility via keyboard shortcuts.
 *
 * @module PrivacyPolicy
 */

import { LightningElement } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

import Privacy_Policy from "@salesforce/label/c.Privacy_Policy";
import Privacy_Notice from "@salesforce/label/c.Privacy_Notice";
import Purpose from "@salesforce/label/c.Purpose";
import Personal_Confidential_Information from "@salesforce/label/c.Personal_Confidential_Information";
import Minor_s_Privacy_Policy from "@salesforce/label/c.Minor_s_Privacy_Policy";
import Security from "@salesforce/label/c.Security";
import Cookies_and_Tracking from "@salesforce/label/c.Cookies_and_Tracking";
import Third_Party_Services from "@salesforce/label/c.Third_Party_Services";
import Button_Back_to_Home from "@salesforce/label/c.Button_Back_to_Home";


export default class PrivacyPolicy extends NavigationMixin(LightningElement) {
     /**
   * Handle keyboard shortcut (Enter/Space) for accessibility
   * @param {KeyboardEvent} event
   */
//Custom Labels
 label={
  Privacy_Policy,
  Privacy_Notice,
  Purpose,
  Personal_Confidential_Information,
  Minor_s_Privacy_Policy,
  Security,
  Cookies_and_Tracking,
  Third_Party_Services,
  Button_Back_to_Home

 }

  /**
   * Handle keyboard shortcut (Enter/Space) for accessibility
   * @param {KeyboardEvent} event
   */
  handleKeydown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.target.click();
    }
  }

  /**
   * Navigate back to the Home page using NavigationMixin
   */
  navigateHome() {
    this[NavigationMixin.Navigate]({
      type: 'comm__namedPage',
      attributes: {
        name: 'Home' // API name of your Experience Builder page
      }
    });
  }

}