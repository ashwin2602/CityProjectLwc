/**
 * @author Samiksha Dudhe
 * @version 1.0
 * @file MyCases.js
 * @description
 * Lightning Web Component to display a list of Cases related to the logged-in user.
 * Fetches cases via the Apex controller MyCaseController.getMyCases().
 * Displays cases in a lightning-datatable with columns: Case Number, Status, Priority, Type, City, and Created Date.
 */

import { LightningElement, track, wire } from "lwc";
import getMyCases from "@salesforce/apex/MyCaseController.getMyCases";

// Importing custom labels for multilingual support
import Case_Number from "@salesforce/label/c.Case_Number";
import Case_Status from "@salesforce/label/c.Case_Status";
import Case_Priority from "@salesforce/label/c.Case_Priority";
import Case_Type from "@salesforce/label/c.Case_Type";
import Case_City from "@salesforce/label/c.Case_City";
import Case_Created from "@salesforce/label/c.Case_Created";
import No_cases_found from "@salesforce/label/c.No_cases_found";

export default class MyCases extends LightningElement {
  /**
   * @description Exposes imported custom labels to template
   * @type {Object}
   */
  label = {
    No_cases_found
  };

  /**
   * @description Stores list of Case records fetched from Apex
   * @type {Array}
   */
  @track cases = [];

  /**
   * @description Stores error message if Apex call fails
   * @type {string}
   */
  @track errorMessage;

  /**
   * @description Columns definition for lightning-datatable
   * @type {Array}
   */
  columns = [
    { label: Case_Number, fieldName: "CaseNumber", type: "text" },
    { label: Case_Status, fieldName: "Status", type: "text" },
    { label: Case_Priority, fieldName: "Priority", type: "text" },
    { label: Case_Type, fieldName: "Type", type: "text" },
    { label: Case_City, fieldName: "CityCRM__Address__c", type: "text" },
    {
      label: Case_Created,
      fieldName: "CreatedDate",
      type: "date",
      typeAttributes: {
        year: "numeric",
        month: "short",
        day: "2-digit"
      }
    }
  ];

  /**
   * @description Wire adapter to fetch cases from Apex controller method 'getMyCases'.
   *              Automatically called when the component loads.
   * @param {Object} param0 - Contains data or error returned by the Apex call.
   */
  @wire(getMyCases)
  wiredCases({ error, data }) {
    if (data) {
      this.cases = data;
      this.errorMessage = undefined;
    } else if (error) {
      this.cases = [];
      this.errorMessage = error?.body?.message || "Unknown error";
    }
  }

  /**
   * @description Getter property used in template to conditionally display table or no-record message.
   * @returns {boolean} - True if cases are available, false otherwise
   */
  get hasCases() {
    return this.cases && this.cases.length > 0;
  }
}