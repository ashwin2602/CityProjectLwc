/**
 * @file freedomofInformationAct.js
 * @author Ashwin Vora
 * @version 1.0
 * @created 
 * @description This is the JavaScript file for the Freedom of Information Act (FOIA) Lightning Web Component (LWC).
 *
 * @module freedomofInformationAct
 */
import { LightningElement } from "lwc";
import { NavigationMixin } from "lightning/navigation";

//Import Custom Labels
import Freedom_of_Information_Act from "@salesforce/label/c.Freedom_of_Information_Act";
import Overview from "@salesforce/label/c.Overview";
import Your_Rights from "@salesforce/label/c.Your_Rights";
import Exemptions from "@salesforce/label/c.Exemptions";
import How_to_Submit_a_Request from "@salesforce/label/c.How_to_Submit_a_Request";
import Processing_Timelines from "@salesforce/label/c.Processing_Timelines";
import Fees from "@salesforce/label/c.Fees";
import Appeals_Dispute_Resolution from "@salesforce/label/c.Appeals_Dispute_Resolution";
import Agency_Responsibilities from "@salesforce/label/c.Agency_Responsibilities";
import Accessibility_Commitment from "@salesforce/label/c.Accessibility_Commitment";
import Keyboard_Navigation from "@salesforce/label/c.Keyboard_Navigation";
import Screen_Reader_Support from "@salesforce/label/c.Screen_Reader_Support";
import Color_Contrast from "@salesforce/label/c.Color_Contrast";
import Text_Resizing from "@salesforce/label/c.Text_Resizing";
import Contact_Information from "@salesforce/label/c.Fees";
import Button_Back_to_Home from "@salesforce/label/c.Button_Back_to_Home";

//export default class FreedomofInformationAct extends LightningElement {
export default class FreedomofInformationAct extends NavigationMixin(
  LightningElement
)
 {
  
  /**
   *
   * @type {{ Freedom_of_Information_Act: any; Overview: any; Your_Rights: any; Exemptions: any; How_to_Submit_a_Request: any; Processing_Timelines: any; Fees: any; Appeals_Dispute_Resolution: any; Agency_Responsibilities: any; ... 6 more ...; Button_Back_to_Home: any; }}
   */
  label = {
    Freedom_of_Information_Act,
    Overview,
    Your_Rights,
    Exemptions,
    How_to_Submit_a_Request,
    Processing_Timelines,
    Fees,
    Appeals_Dispute_Resolution,
    Agency_Responsibilities,
    Accessibility_Commitment,
    Keyboard_Navigation,
    Screen_Reader_Support,
    Color_Contrast,
    Text_Resizing,
    Contact_Information,
    Button_Back_to_Home
  };

  /**
   * Handles keydown events for accessibility.
   * @param {KeyboardEvent} event - The keyboard event.
   */
  handleKeydown(event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.target.click();
    }
  }

  /**
   * Navigates to the Home page.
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