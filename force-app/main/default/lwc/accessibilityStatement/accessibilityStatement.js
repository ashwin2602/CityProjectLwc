import { LightningElement } from "lwc";
import { NavigationMixin } from "lightning/navigation";

import Accessibility_Statement from "@salesforce/label/c.Accessibility_Statement";
import Our_Commitment from "@salesforce/label/c.Our_Commitment";
import Keyboard_Navigation from "@salesforce/label/c.Keyboard_Navigation";
import Screen_Reader_Compatibility from "@salesforce/label/c.Screen_Reader_Compatibility";
import Color_Contrast from "@salesforce/label/c.Color_Contrast";
import Text_Resizing from "@salesforce/label/c.Text_Resizing";
import Skip_Navigation_Landmarks from "@salesforce/label/c.Skip_Navigation_Landmarks";
import Ongoing_Testing from "@salesforce/label/c.Ongoing_Testing";
import Contact_for_Accessibility_Support from "@salesforce/label/c.Contact_for_Accessibility_Support";
import Button_Back_to_Home from "@salesforce/label/c.Button_Back_to_Home";

export default class AccessibilityStatement extends NavigationMixin(
  LightningElement
) {
  label = {
    Accessibility_Statement,
    Our_Commitment,
    Keyboard_Navigation,
    Screen_Reader_Compatibility,
    Color_Contrast,
    Text_Resizing,
    Skip_Navigation_Landmarks,
    Ongoing_Testing,
    Contact_for_Accessibility_Support,
    Button_Back_to_Home
  };

  handleKeydown(event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.target.click();
    }
  }

  navigateHome() {
    this[NavigationMixin.Navigate]({
      type: "comm__namedPage",
      attributes: {
        name: "Home" // adjust as needed
      }
    });
  }
}