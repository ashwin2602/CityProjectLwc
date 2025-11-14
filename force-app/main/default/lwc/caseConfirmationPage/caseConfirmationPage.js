import { LightningElement } from 'lwc';

import Case_Created_Successfully from "@salesforce/label/c.Case_Created_Successfully";
import CaseConfirmationPage_Message from "@salesforce/label/c.CaseConfirmationPage_Message";


export default class CaseConfirmationPage extends LightningElement {

    //custom labels
    label={
        Case_Created_Successfully,
        CaseConfirmationPage_Message
    }
}