/** @file 
 * LWC JavaScript file for Contact City Page component
 * This component displays contact information for various offices.
 * It includes an image, descriptive text, and a data table with office details.
 */

import { LightningElement, track } from 'lwc';
import njImage from '@salesforce/resourceUrl/njImage';

//Import Custom Labels
import Contact_Us_Page_Title from "@salesforce/label/c.Contact_Us_Page_Title";
import Contact_Us_Page_Paragraph1 from "@salesforce/label/c.Contact_Us_Page_Paragraph1";
import Contact_Us_Page_Paragraph2 from "@salesforce/label/c.Contact_Us_Page_Paragraph2";
import Contact_Us_Page_Paragraph3 from "@salesforce/label/c.Contact_Us_Page_Paragraph3";
import Office_Contacts from "@salesforce/label/c.Office_Contacts";
import Office from "@salesforce/label/c.Office";
import Phone_Number from "@salesforce/label/c.Phone_Number";
import Email_Address from "@salesforce/label/c.Email_Address";


export default class ContactCityPage extends LightningElement {

    
   /**
    * Image source for New Jersey office
    *
    * @type {string}
    */
   @track njImage = njImage;

    
    /**
     * Alt text for New Jersey office image
     *
     * @type {string}
     */
    @track altText = 'New Jersey Image';

    
     /**
      * Description placeholder
      *
      * @type {{ Contact_Us_Page_Title: any; Contact_Us_Page_Paragraph1: any; Contact_Us_Page_Paragraph2: any; Contact_Us_Page_Paragraph3: any; Office_Contacts: any; Phone_Number: any; Email_Address: any; }}
      */
     label = {
        Contact_Us_Page_Title,
        Contact_Us_Page_Paragraph1,
        Contact_Us_Page_Paragraph2,
        Contact_Us_Page_Paragraph3,
        Office_Contacts,
        Phone_Number,
        Email_Address
    };

     
    /**
     * Columns definition for the data table
     *
     * @type {Array<{ label: string; fieldName: string; type: string }>}
     */
    columns = [
        { label: Office, fieldName: 'office', type: 'text' },
        { label: Phone_Number, fieldName: 'phone', type: 'phone' },
        { label: Email_Address, fieldName: 'email', type: 'email' }
    ];

    /**
     * Data for the data table
     *
     * @type {Array<{ id: string; office: string; phone: string; email: string }>}
     */
    data = [
        { id: '1', office: 'New York', phone: '(212) 555-1234', email: 'ny.office@example.com' },
        { id: '2', office: 'Los Angeles', phone: '(310) 555-5678', email: 'la.office@example.com' },
        { id: '3', office: 'Chicago', phone: '(312) 555-9012', email: 'chicago.office@example.com' },
        { id: '4', office: 'Houston', phone: '(713) 555-3456', email: 'houston.office@example.com' }
    ];



}