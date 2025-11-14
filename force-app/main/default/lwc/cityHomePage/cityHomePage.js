/**
 * @file cityHomePage.js
 * @description LWC component representing the home page of the City Services portal.
 * Displays a list of service categories (e.g., Parking, Dumping, Street Light issues) 
 * and allows navigation to the issue registration page or other Experience Cloud pages.
 */
import { LightningElement, track } from "lwc";
import { NavigationMixin } from "lightning/navigation";

import garbageImageFile from "@salesforce/resourceUrl/garbageImageFile";
import streetLightImageFile from "@salesforce/resourceUrl/streetLightImageFile";
import waterImageFile from "@salesforce/resourceUrl/waterImageFile";
import otherImageFile from "@salesforce/resourceUrl/otherImageFile";
import graffitiImageFile from "@salesforce/resourceUrl/graffitiImageFile";
import parkingIssueImageFile from "@salesforce/resourceUrl/parkingIssueImageFile";


import Parking_Issue from "@salesforce/label/c.Parking_Issue";
import Dumping_Issue from "@salesforce/label/c.Dumping_Issue";
import Graffiti_Issue from "@salesforce/label/c.Graffiti_Issue";
import Water_Supply_Issue from "@salesforce/label/c.Water_Supply_Issue";
import Street_Light_Issue from "@salesforce/label/c.Street_Light_Issue";
import Other_Issues from "@salesforce/label/c.Other_Issues";

// Import description labels
import Parking_Issue_Desc from "@salesforce/label/c.Parking_Issue_Desc";
import Dumping_Issue_Desc from "@salesforce/label/c.Dumping_Issue_Desc";
import Graffiti_Issue_Desc from "@salesforce/label/c.Graffiti_Issue_Desc";
import Water_Supply_Issue_Desc from "@salesforce/label/c.Water_Supply_Issue_Desc";
import Street_Light_Issue_Desc from "@salesforce/label/c.Street_Light_Issue_Desc";
import Other_Issues_Desc from "@salesforce/label/c.Other_Issues_Desc";


import Services_Header from "@salesforce/label/c.Services_Header";


export default class CityHomePage extends NavigationMixin(LightningElement) {

    /**
     * Description placeholder
     *
     * @type {boolean}
     */
    @track showAlert = true;


    /**
     * Description placeholder
     *
     * @type {Array<Object>}
     */
    services = [
        { id: "Parking", imageUrl: parkingIssueImageFile, title: Parking_Issue, description: Parking_Issue_Desc, value: "Parking Issue" },
        { id: "Dumping", imageUrl: garbageImageFile, title: Dumping_Issue, description: Dumping_Issue_Desc, value: "Dumping Issue" },
        { id: "Graffiti", imageUrl: graffitiImageFile, title: Graffiti_Issue, description: Graffiti_Issue_Desc, value: "Graffiti Issue" },
        { id: "Water Supply", imageUrl: waterImageFile, title: Water_Supply_Issue, description: Water_Supply_Issue_Desc, value: "Water Supply Issue" },
        { id: "Street Light Issue", imageUrl: streetLightImageFile, title: Street_Light_Issue, description: Street_Light_Issue_Desc, value: "Street Light Issue" },
        { id: "Other Issues", imageUrl: otherImageFile, title: Other_Issues, description: Other_Issues_Desc, value: "Other Issues" }
    ];


    /**
     * Description placeholder
     *
     * @type {{ Services_Header: any; }}
     */
    label = {
        Services_Header
    };

    /**  * Handles the 'serviceselect' event from a child component.
     * Navigates to the issue registration page with the selected service type.
     * @param {CustomEvent} event - The event object containing the selected service detail.
     */
    handleServiceSelect(event) {
        const serviceType = event.detail.service;  // already the master value


        if (!serviceType) {
            return;
        }

        this[NavigationMixin.Navigate]({
            type: "comm__namedPage",
            attributes: { name: "registerIssue__c" },
            state: { issueType: serviceType } // English API value always
        });
    }


    /**
     * Navigates to a specified Experience Cloud page.
     * @param {string} pageApiName - The API name of the target page.
     */
    navigateToExperiencePage(pageApiName) {


        this[NavigationMixin.Navigate]({
            type: "comm__namedPage",
            attributes: { name: pageApiName }
        })
            .catch((error) => {
                if (error.message?.includes("not found")) {
                    this.showErrorMessage(`The page "${pageApiName}" was not found.`);
                } else {
                    this.showErrorMessage("Navigation failed due to a technical issue.");
                }
            });
    }

    /** Displays an error message to the user.
     * @param {string} message - The error message to display.
     */
    closeAlert() {
        this.showAlert = false;
    }
}