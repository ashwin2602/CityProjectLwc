/**
 * @file trackMyRequest.js
 * @author Manasi Karlekar
 * @description
 * Lightning Web Component that displays a logged-in user's recent Case records.
 * Supports dynamic filtering, timeline selection (Weekly, Monthly, etc.),
 * location-based search, and record navigation.
 *
 * Integrates with Apex controller `CaseListController.getRecentCases`
 * to retrieve Case data filtered by the current user's Contact.
 *
 * Includes dynamic UI behaviors for:
 *  - Filter management (Apply / Clear)
 *  - Custom date range selection
 *  - Modal-based Case status updates
 *  - Data table rendering and toast notifications
 */

import { LightningElement, track, wire } from "lwc";
import getRecentCases from "@salesforce/apex/CaseListController.getRecentCases";
import { ShowToastEvent } from "lightning/platformShowToastEvent";
import { NavigationMixin } from "lightning/navigation";
import CASE_OBJECT from "@salesforce/schema/Case";
import TYPE_FIELD from "@salesforce/schema/Case.Type";
import PRIORITY_FIELD from "@salesforce/schema/Case.Priority";
import { getObjectInfo, getPicklistValues } from "lightning/uiObjectInfoApi";

// Custom labels for localization and UI text
import TRACK_REQUEST_TITLE from "@salesforce/label/c.Track_Request_Title";
import TIMELINE_LABEL from "@salesforce/label/c.Timeline_Label";
import FROM_LABEL from "@salesforce/label/c.From_Label";
import TO_LABEL from "@salesforce/label/c.To_Label";
import BUTTON_APPLY_FILTERS from "@salesforce/label/c.Button_Apply_Filters";
import BUTTON_CLEAR from "@salesforce/label/c.Button_Clear";
import BUTTON_SAVE from "@salesforce/label/c.Button_Save";
import BUTTON_CANCEL from "@salesforce/label/c.Button_Cancel";
import MODAL_UPDATE_CASE_STATUS from "@salesforce/label/c.Modal_Update_Case_Status";
import CASES_BADGE_TEXT from "@salesforce/label/c.Cases_Badge_Text";
import Case_Number from "@salesforce/label/c.Case_Number";
import Case_Status from "@salesforce/label/c.Case_Status";
import Case_Priority from "@salesforce/label/c.Case_Priority";
import Case_Type from "@salesforce/label/c.Case_Type";
import Case_City from "@salesforce/label/c.Case_City";
import Case_Created from "@salesforce/label/c.Case_Created";
import Timeline_Weekly from "@salesforce/label/c.Timeline_Weekly";
import Timeline_Monthly from "@salesforce/label/c.Timeline_Monthly";
import Timeline_Quarterly from "@salesforce/label/c.Timeline_Quarterly";
import Timeline_Yearly from "@salesforce/label/c.Timeline_Yearly";
import Timeline_Custom from "@salesforce/label/c.Timeline_Custom";
import Location_address_city from "@salesforce/label/c.Location_address_city";
import Filter_All from "@salesforce/label/c.Filter_All";

/**
 * @constant
 * @type {Array<Object>}
 * @description Column configuration for the Case datatable.
 */
const COLUMNS = [
  { label: Case_Number, fieldName: "CaseNumber", type: "text" },
  { label: Case_Status, fieldName: "Status", type: "text" },
  { label: Case_Priority, fieldName: "Priority", type: "text" },
  { label: Case_Type, fieldName: "Type", type: "text" },
  { label: Case_City, fieldName: "CityCRM__Address__c", type: "text" },
  {
    label: Case_Created,
    fieldName: "CreatedDate",
    type: "date",
    typeAttributes: { year: "numeric", month: "short", day: "2-digit" }
  }
];

export default class TrackMyRequest extends NavigationMixin(LightningElement) {
  /**
   * @type {Object}
   * @description Label references for use in the template.
   */
  label = {
    TRACK_REQUEST_TITLE,
    TIMELINE_LABEL,
    FROM_LABEL,
    TO_LABEL,
    BUTTON_APPLY_FILTERS,
    BUTTON_CLEAR,
    BUTTON_SAVE,
    BUTTON_CANCEL,
    MODAL_UPDATE_CASE_STATUS,
    CASES_BADGE_TEXT,
    Case_Type,
    Case_Priority,
    Location_address_city
  };

  /** @type {Array<Object>} Datatable column configuration. */
  columns = COLUMNS;

  /** @type {Array<Object>} Full set of retrieved Case records. */
  @track allCases = [];

  /** @type {Array<Object>} Filtered Case records displayed in the table. */
  @track rows = [];

  /**
   * @type {Object}
   * @description Stores all filter criteria for Case retrieval.
   */
  @track filters = {
    type: "",
    timeline: "Weekly",
    priority: "",
    fromDate: "",
    toDate: "",
    location: ""
  };

  /** @type {boolean} Indicates if no Case data was found after filtering. */
  noCasesMessage = false;

  /** @type {boolean} Indicates data loading spinner state. */
  loading = false;

  /** @type {boolean} Controls the filter section expand/collapse state. */
  expanded = false;

  /** @type {boolean} Controls Case datatable visibility. */
  showTable = false;

  /** @type {boolean} Determines if custom date inputs should be displayed. */
  showCustomDates = false;

  // Modal state
  /** @type {boolean} Controls visibility of the Case Update modal. */
  showUpdateModal = false;
  /** @type {?string} Holds currently selected Case Id for update. */
  selectedCaseId = null;

  // Filter state
  /** @type {boolean} Determines if Clear button should be disabled. */
  @track isClearDisabled = true;
  /** @type {boolean} Indicates if filters have been applied at least once. */
  filtersApplied = false;

  // Picklist configuration
  /** @type {Array<Object>} Type picklist options. */
  typeOptions = [{ label: Filter_All, value: "" }];
  /** @type {Array<Object>} Priority picklist options. */
  priorityOptions = [{ label: Filter_All, value: "" }];
  /** @type {Array<Object>} Timeline picklist options. */
  timelineOptions = [
    { label: Timeline_Weekly, value: "Weekly" },
    { label: Timeline_Monthly, value: "Monthly" },
    { label: Timeline_Quarterly, value: "Quarterly" },
    { label: Timeline_Yearly, value: "Yearly" },
    { label: Timeline_Custom, value: "Custom" }
  ];

  /** @wire Retrieves Case object metadata (record type info). */
  @wire(getObjectInfo, { objectApiName: CASE_OBJECT })
  objectInfo;

  /** @wire Retrieves Case Type picklist values dynamically. */
  @wire(getPicklistValues, {
    recordTypeId: "$objectInfo.data.defaultRecordTypeId",
    fieldApiName: TYPE_FIELD
  })
  wiredType({ data }) {
    if (data) {
      this.typeOptions = [
        { label: Filter_All, value: "" },
        ...data.values.map((v) => ({ label: v.label, value: v.value }))
      ];
    }
  }

  /** @wire Retrieves Case Priority picklist values dynamically. */
  @wire(getPicklistValues, {
    recordTypeId: "$objectInfo.data.defaultRecordTypeId",
    fieldApiName: PRIORITY_FIELD
  })
  wiredPriority({ data }) {
    if (data) {
      this.priorityOptions = [
        { label: Filter_All, value: "" },
        ...data.values.map((v) => ({ label: v.label, value: v.value }))
      ];
    }
  }

  /**
   * @description Lifecycle hook called when the component is initialized.
   *              Ensures Clear button reflects initial filter state.
   */
  connectedCallback() {
    this.updateClearState();
  }

  /**
   * @description Toggles the visibility of the filter section.
   */
  handleToggle() {
    this.expanded = !this.expanded;
  }

  /**
   * @description Handles updates to individual filter fields.
   * @param {Event} event - Input change event from the filter UI.
   */
  handleChange(event) {
    const { name, value } = event.target;
    this.filters = { ...this.filters, [name]: value };
    this.updateClearState();
  }

  /**
   * @description Handles changes in the timeline dropdown.
   *              Displays custom date fields if "Custom" is selected.
   * @param {CustomEvent} event - Lightning combobox change event.
   */
  handleTimelineChange(event) {
    const value = event.detail.value;
    this.filters = { ...this.filters, timeline: value };
    this.showCustomDates = value === "Custom";
    this.updateClearState();
  }

  /**
   * @description Computed property to determine if Apply button should be disabled.
   * @returns {boolean}
   */
  get isApplyDisabled() {
    return !this.filters.type || this.filters.type.trim() === "";
  }

  /**
   * @description Applies selected filters to retrieve Case records from Apex.
   *              Validates input, handles loading state, and displays toast messages.
   */
  async applyFilters() {
    if (!this.filters.type || this.filters.type.trim() === "") {
      this.showToast(
        "Error",
        "Please select a Type before applying filters.",
        "error"
      );
      return;
    }

    this.loading = true;
    this.noCasesMessage = false;

    try {
      const data = await getRecentCases({ limitSize: 200 });
      this.allCases = data || [];
      this.rows = this.allCases.filter((c) => this._matchesFilters(c));

      this.showTable = this.rows.length > 0;
      this.noCasesMessage = this.rows.length === 0;
      this.filtersApplied = true;
    } catch (err) {
      this.showToast("Error", this._reduceError(err), "error");
      this.rows = [];
      this.showTable = false;
      this.noCasesMessage = true;
      this.filtersApplied = true;
    } finally {
      this.loading = false;
      this.updateClearState();
    }
  }

  /**
   * @description Clears all applied filters and resets component UI state.
   */
  clearFilters() {
    this.filters = {
      type: "",
      timeline: "Weekly",
      priority: "",
      fromDate: "",
      toDate: "",
      location: ""
    };
    this.showCustomDates = false;
    this.rows = [];
    this.showTable = false;
    this.noCasesMessage = false;
    this.filtersApplied = false;
    this.updateClearState();
  }

  /**
   * @description Evaluates the current filter state and updates the "Clear" button availability.
   */
  updateClearState() {
    const f = this.filters || {};
    const anySet =
      (f.type && f.type !== "") ||
      (f.timeline && f.timeline !== "" && f.timeline !== "Weekly") ||
      (f.priority && f.priority !== "") ||
      (f.location && f.location.trim() !== "") ||
      (f.fromDate && f.fromDate !== "") ||
      (f.toDate && f.toDate !== "");

    this.isClearDisabled = !(anySet && this.filtersApplied);
  }

  /**
   * @description Checks whether a given Case record matches the current filter criteria.
   * @param {Object} c - Case record to test.
   * @returns {boolean} True if record matches filters, else false.
   */
  _matchesFilters(c) {
    const f = this.filters;
    if (f.type && c.Type !== f.type) return false;
    if (f.priority && c.Priority !== f.priority) return false;

    let from = null;
    let to = null;
    if (f.timeline && f.timeline !== "Custom") {
      const now = new Date();
      if (f.timeline === "Weekly")
        from = new Date(now.getTime() - 7 * 24 * 3600 * 1000);
      else if (f.timeline === "Monthly")
        from = new Date(now.getTime() - 30 * 24 * 3600 * 1000);
      else if (f.timeline === "Quarterly")
        from = new Date(now.getTime() - 90 * 24 * 3600 * 1000);
      else if (f.timeline === "Yearly")
        from = new Date(now.getTime() - 365 * 24 * 3600 * 1000);
      to = new Date();
    } else if (f.timeline === "Custom" && (f.fromDate || f.toDate)) {
      if (f.fromDate) from = new Date(f.fromDate);
      if (f.toDate) {
        to = new Date(f.toDate);
        to.setHours(23, 59, 59, 999);
      }
    }

    if (from && new Date(c.CreatedDate) < from) return false;
    if (to && new Date(c.CreatedDate) > to) return false;

    if (f.location && f.location.trim() !== "") {
      const val = f.location.toLowerCase();
      const caseCity = (c.CityCRM__Address__c || "").toLowerCase();
      if (!caseCity.includes(val)) return false;
    }

    return true;
  }

  /**
   * @description Handles user actions on datatable rows (view/update).
   * @param {CustomEvent} event - Row action event.
   */
  handleRowAction(event) {
    const action = event.detail.action;
    const row = event.detail.row;
    if (action.name === "view") {
      this[NavigationMixin.Navigate]({
        type: "standard__recordPage",
        attributes: {
          recordId: row.Id,
          objectApiName: "Case",
          actionName: "view"
        }
      });
    } else if (action.name === "update") {
      this.selectedCaseId = row.Id;
      this.showUpdateModal = true;
    }
  }

  /** @description Closes the Case update modal. */
  closeModal() {
    this.showUpdateModal = false;
    this.selectedCaseId = null;
  }

  /**
   * @description Handles successful Case update from modal and refreshes Case list.
   */
  handleUpdateSuccess() {
    this.closeModal();
    this.applyFilters();
    this.showToast(
      "Success",
      "Status updated. Notifications will be sent.",
      "success"
    );
  }

  /**
   * @description Handles Case update errors from modal.
   * @param {Event} evt - Error event from lightning-record-edit-form.
   */
  handleUpdateError(evt) {
    this.showToast("Error", this._reduceError(evt), "error");
  }

  /**
   * @description Displays a Lightning toast message.
   * @param {string} title - Toast title.
   * @param {string} message - Toast body.
   * @param {"info"|"success"|"error"|"warning"} [variant="info"] - Toast variant.
   */
  showToast(title, message, variant = "info") {
    this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
  }

  /**
   * @description Utility to normalize various error structures into a readable string.
   * @param {Object} err - Error object returned from Apex or LWC runtime.
   * @returns {string} Simplified error message.
   */
  _reduceError(err) {
    try {
      if (!err) return "Unknown error";
      if (Array.isArray(err.body))
        return err.body.map((e) => e.message).join(", ");
      if (err.body && err.body.message) return err.body.message;
      return JSON.stringify(err);
    } catch (e) {
      this.error = e;
      return "Unknown error";
    }
  }
}