/**
 * @author Ashwin Vora
 * @version 1.0
 * @file webToCase.js
 * @description
 * Lightning Web Component that allows authenticated users to submit cases with
 * geolocation data, issue details, and optional file attachments. 
 * Integrates Google reCAPTCHA for spam protection, Lightning Message Service (LMS) 
 * for address updates, and supports automatic field population for logged-in users.
 */


import basePath from "@salesforce/community/basePath";
import { LightningElement, track, wire } from "lwc";
import recaptchaResource from "@salesforce/resourceUrl/captcha";
import createCaseWithCaptcha from "@salesforce/apex/RecaptchaCaseController.createCaseWithCaptcha";
import { subscribe, MessageContext } from "lightning/messageService";
import ADDRESS_CHANNEL from "@salesforce/messageChannel/AddressMessageChannel__c";
import { CurrentPageReference, NavigationMixin } from "lightning/navigation";
import { getRecord } from "lightning/uiRecordApi";
import USER_ID from "@salesforce/user/Id";

import First_Name from "@salesforce/label/c.First_Name";
import Last_Name from "@salesforce/label/c.Last_Name";
import Email from "@salesforce/label/c.Email";
import Phone from "@salesforce/label/c.Phone";
import Address from "@salesforce/label/c.Address";
import Description from "@salesforce/label/c.Description";
import Is_issue_Offensive from "@salesforce/label/c.Is_issue_Offensive";
import Attachments from "@salesforce/label/c.Attachments";
import Button_Submit from "@salesforce/label/c.Button_Submit";
import WebToCase_Error_Message from "@salesforce/label/c.WebToCase_Error_Message";
import Captcha_Error_Message from "@salesforce/label/c.Captcha_Error_Message";
import Case_Creation_Success_Message from "@salesforce/label/c.Case_Creation_Success_Message";
import Case_Creation_Failed_Message from "@salesforce/label/c.Case_Creation_Failed_Message";
import Register_Label from "@salesforce/label/c.Register_Label";
import Please_select_from_map from "@salesforce/label/c.Please_select_from_map";
import Parking_Issue from "@salesforce/label/c.Parking_Issue";
import Dumping_Issue from "@salesforce/label/c.Dumping_Issue";
import Street_Light_Issue from "@salesforce/label/c.Street_Light_Issue";
import Water_Supply_Issue from "@salesforce/label/c.Water_Supply_Issue";
import Graffiti_Issue from "@salesforce/label/c.Graffiti_Issue";
import Other_Issues from "@salesforce/label/c.Other_Issues";

import IS_GUEST_USER from "@salesforce/user/isGuest";

const FIELDS = [
  "User.ContactId",
  "User.Contact.FirstName",
  "User.Contact.LastName",
  "User.Contact.Email"
];

export default class WebToCase extends NavigationMixin(LightningElement) {

  /**
   * Google reCAPTCHA script resource URL.
   * @type {string}
   */
  recaptchaResourceUrl = recaptchaResource;

   /**
   * Object containing all label references for multi-language support.
   * @type {Object}
   */
  
  label = {
    First_Name,
    Last_Name,
    Email,
    Phone,
    Address,
    Description,
    Is_issue_Offensive,
    Attachments,
    Button_Submit,
    WebToCase_Error_Message,
    Captcha_Error_Message,
    Case_Creation_Success_Message,
    Case_Creation_Failed_Message,
    Please_select_from_map,
    Parking_Issue,
    Dumping_Issue,
    Street_Light_Issue,
    Water_Supply_Issue,
    Graffiti_Issue,
    Other_Issues
  };

  @track firstName = "";
  @track lastName = "";
  @track email = "";
  @track phone = "";
  @track address = "";
  @track description = "";
  @track isOffensive = false;
  @track issueType = "";
  @track emailRegex = "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$";
  @track phoneRegex = "^(\\+\\d{1,3}[- ]?)?\\d{10}$";

  /** Current user ID */
  userId = USER_ID;
  /** Flag to identify guest users */
  isGuestUser = IS_GUEST_USER;

    /** 
   * Controls whether to display the form.
   * The form is hidden for guest users (redirects to login).
   */
  get showForm() {
    return !this.isGuestUser;
  }

   /**
   * Wire adapter to prefill user data from Contact record.
   * @param {Object} data - User record data with nested Contact fields.
   * @param {Object} error - Error information if user record retrieval fails.
   */
  @wire(getRecord, { recordId: "$userId", fields: FIELDS })
  wiredUser({ error, data }) {
    if (data) {
      this.firstName = data.fields.Contact.value.fields.FirstName.value;
      this.lastName = data.fields.Contact.value.fields.LastName.value;
      this.email = data.fields.Contact.value.fields.Email.value;
    } else if (error) {
      console.error("Error fetching user record →", error);
    }
  }

    /** @type {string[]} List of uploaded file ContentDocumentIds */
  @track uploadedFileIds = [];
  acceptedFormats = [
    ".jpg",
    ".jpeg",
    ".png",
    ".pdf",
    ".doc",
    ".docx",
    ".xls",
    ".xlsx",
    ".csv"
  ];

   /** UI state variables */
  @track isDisabled = true;
  @track token = "";
  @track errorMsg = "";
  @track successMsg = "";
  @track isLoading = false;
  subscription;

  /** Lightning Message Service context */
  @wire(MessageContext) messageContext;

   /**
   * Wire adapter for accessing current page parameters.
   * Extracts the issue type from URL (e.g., ?issueType=Parking%20Issue)
   */
  @wire(CurrentPageReference)
  getStateParameters(currentPageReference) {
    if (currentPageReference && currentPageReference.state) {
      this.issueType = currentPageReference.state.issueType || "";
    }
  }

    /**
   * Lifecycle hook executed when the component is inserted in the DOM.
   * Handles:
   *  - Redirecting guest users to login page
   *  - Subscribing to AddressMessageChannel for map address updates
   *  - Listening for reCAPTCHA token postMessage
   */
  connectedCallback() {
    const currentUrl = window.location.href;

    if (this.isGuestUser) {
      window.location.href = `${basePath}/login?startURL=${encodeURIComponent(
        currentUrl
      )}`;
      return;
    }

    this.subscribeToAddressChannel();
    window.addEventListener("message", this.handleMessage.bind(this));
  }

   /**
   * Subscribes to the Lightning Message Service channel for receiving address updates
   * from the map component (DealerMap or DealerMapWithNewVersion).
   */
  subscribeToAddressChannel() {
    if (!this.subscription) {
      this.subscription = subscribe(
        this.messageContext,
        ADDRESS_CHANNEL,
        (message) => this.handleAddressMessage(message)
      );
    }
  }

   /**
   * Handles address data received via Lightning Message Service (LMS).
   * @param {Object} message - Message payload containing `address` string.
   */
  handleAddressMessage(message) {
    if (message && message.address) {
      this.address = message.address;
    }
  }

  /**
   * Handles messages posted from the reCAPTCHA iframe.
   * Once a valid token is received, enables the Submit button.
   * @param {MessageEvent} event - The window message event containing action and token.
   */
  handleMessage(event) {
    if (event.data.action === "reCAPTCHA") {
      this.token = event.data.token;
      this.isDisabled = !this.token;
    }
  }

   /**
   * Generic handler for input field changes.
   * Updates component properties dynamically based on the input's name.
   * @param {Event} event - The input change event.
   */
  handleChange(event) {
    const field = event.target.name;
    this[field] = event.target.value;
  }

  /**
   * Handles changes to the checkbox input for offensive content.
   * @param {Event} event - The checkbox change event.
   */
  handleCheckboxChange(event) {
    this.isOffensive = event.target.checked;
  }

    /**
   * Handles completion of file uploads and stores uploaded ContentDocumentIds.
   * @param {Event} event - The upload finished event containing file details.
   */
  handleUploadFinished(event) {
    const uploadedFiles = event.detail.files;
    this.uploadedFileIds = uploadedFiles.map((file) => file.documentId);
  }

    /**
   * Computed text to display the count of uploaded files.
   * @returns {string} Text summary of uploaded files.
   */
  get uploadedFilesText() {
    if (!this.uploadedFileIds || this.uploadedFileIds.length === 0) {
      return "No files added";
    }
    return `${this.uploadedFileIds.length} file${
      this.uploadedFileIds.length > 1 ? "s" : ""
    } added`;
  }

/**
   * Computes the dynamic title displayed on the form header.
   * Combines the localized "Register" label with the selected issue type.
   * @returns {string} The formatted form header.
   */
get cardTitle() {
    const ISSUE_TYPE_LABELS = {
        "Parking Issue": Parking_Issue,
        "Dumping Issue": Dumping_Issue,
        "Street Light Issue": Street_Light_Issue,
        "Water Supply Issue": Water_Supply_Issue,
        "Graffiti Issue": Graffiti_Issue,
        "Other Issues": Other_Issues
    };
    const typeLabel = ISSUE_TYPE_LABELS[this.issueType] || this.issueType;
    return `${Register_Label} ${typeLabel}`;
}


   /**
   * Handles the main Case submission logic.
   * Performs:
   *  1. Field-level validation for required inputs.
   *  2. Captcha verification.
   *  3. Apex call to create Case and related records.
   *  4. Error handling and user feedback.
   *  5. Page navigation on success.
   */
  async handleSubmit() {
    this.errorMsg = "";
    this.successMsg = "";
    this.isLoading = true;

    // Validate all lightning-inputs and lightning-textareas
    const allInputs = this.template.querySelectorAll(
      "lightning-input, lightning-textarea"
    );

    let allValid = true;
    allInputs.forEach((input) => {
      if (!input.reportValidity()) {
        allValid = false;
      }
    });

    // Show a global error if something missing
    if (!allValid) {
      this.errorMsg = WebToCase_Error_Message; // <-- Global error message restored here
      this.isLoading = false;
      return;
    }

    // Validate Captcha
    if (!this.token) {
      this.errorMsg = Captcha_Error_Message;
      this.isLoading = false;
      return;
    }

    try {
      const result = await createCaseWithCaptcha({
        firstName: this.firstName,
        lastName: this.lastName,
        email: this.email,
        phone: this.phone,
        address: this.address,
        type: this.issueType,
        description: this.description,
        isOffensive: this.isOffensive,
        documentIds: this.uploadedFileIds,
        captchaToken: this.token
      });

      if (result === "SUCCESS") {
        this.successMsg = Case_Creation_Success_Message;
        this.navigateToExperiencePage();
        this.resetForm();
      } else {
        this.errorMsg = result || Case_Creation_Failed_Message;
      }
    } catch (e) {
      this.errorMsg =
        "Error submitting form: " + (e.body?.message || e.message);
    } finally {
      this.isLoading = false;
    }
  }

   /**
   * Resets all form fields and clears uploaded files and captcha token.
   * Used after successful Case creation.
   */
  resetForm() {
    this.firstName = "";
    this.lastName = "";
    this.email = "";
    this.phone = "";
    this.address = "";
    this.description = "";
    this.isOffensive = false;
    this.uploadedFileIds = [];
    this.token = "";
    this.isDisabled = true;

    const fileUpload = this.template.querySelector("lightning-file-upload");
    if (fileUpload) fileUpload.value = [];
  }

  /**
   * Returns Case priority based on whether the issue is offensive.
   * @returns {string} "High" if offensive, otherwise "Medium".
   */
  get casePriority() {
    return this.isOffensive ? "High" : "Medium";
  }

    /**
   * Navigates to the Case Confirmation page after successful submission.
   * Uses Experience Cloud named page navigation.
   */
  navigateToExperiencePage() {
    this[NavigationMixin.Navigate]({
      type: "comm__namedPage",
      attributes: { name: "Case_Confirmation_Page__c" }
    });
  }
}