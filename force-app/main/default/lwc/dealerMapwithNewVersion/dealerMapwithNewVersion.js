/**
 * @file DealerMapwithNewVersion.js
 * @author Ashwin Vora
 * @version 1.0
 * @created
 * @description Lightning Web Component that integrates Leaflet maps to allow users to
 * search, validate, and select a location within New Jersey (or configured state boundaries).
 * Supports geolocation, address lookup, validation, and message publishing via LMS.
 *
 * @module DealerMapwithNewVersion
 */

import { LightningElement, track, wire } from "lwc";
import { loadScript, loadStyle } from "lightning/platformResourceLoader";
import leaflet from "@salesforce/resourceUrl/Leaflet";
import getAddressFromCoordinates from "@salesforce/apex/GeoLocationController.getAddressFromCoordinates";
import fetchLocationData from "@salesforce/apex/GeoLocationController.fetchLocationData";
import { ShowToastEvent } from "lightning/platformShowToastEvent"; // Added missing import
import { publish, MessageContext } from "lightning/messageService";
import ADDRESS_CHANNEL from "@salesforce/messageChannel/AddressMessageChannel__c";

//Import custsom labels
import MapWithNewVersion_Title from "@salesforce/label/c.MapWithNewVersion_Title";
import EnterNewJerseyLocation from "@salesforce/label/c.EnterNewJerseyLocation";
import Search_for_a_location_only_in_New_Jersey from "@salesforce/label/c.Search_for_a_location_only_in_New_Jersey";
import Verified_NJ_Location from "@salesforce/label/c.Verified_NJ_Location";
import Within_state_boundaries from "@salesforce/label/c.Within_state_boundaries";
import Location_Error from "@salesforce/label/c.Location_Error";
import Outside_New_Jersey_Boundaries from "@salesforce/label/c.Outside_New_Jersey_Boundaries";
import Search_Required from "@salesforce/label/c.Search_Required";
import currentLocationImage from "@salesforce/resourceUrl/currentLocationImage";
import Use_Current_Location from "@salesforce/label/c.Use_Current_Location";

export default class DealerMapwithNewVersion extends LightningElement {
  /**
   * @description Label references for component UI.
   * @type {Object}
   */

  label = {
    MapWithNewVersion_Title,
    EnterNewJerseyLocation,
    Search_for_a_location_only_in_New_Jersey,
    Verified_NJ_Location,
    Within_state_boundaries,
    Location_Error,
    Outside_New_Jersey_Boundaries,
    Search_Required,
    Use_Current_Location
  };

  /**
   * @description Current address being displayed.
   * @type {string}
   */
  @track address = "Loading...";
  /**
   * @description Error message for the component.
   * @type {string}
   */
  @track error = "";
  /**
   * @description Loading state for async operations.
   * @type {boolean}
   */
  @track isLoading = false;
  /**
   * @description User input for location search.
   * @type {string}
   */
  @track searchTerm = "";
  /**
   * @description List of location suggestions based on user input.
   * @type {Array}
   */
  @track suggestions = [];
  /**
   * @description Flag indicating if the selected location is within New Jersey.
   * @type {boolean}
   */
  @track isNewJerseyLocation = false;
  /**
   * @description Flag to control initial badge state.
   * @type {boolean}
   */
  @track showInitial = true; //Default badge state = neutral
  userPhoto = currentLocationImage;

  /**
   * @description Message context for LMS.
   * @type {Object}
   */
  @wire(MessageContext)
  messageContext;

  // New Jersey approximate boundaries
  // NJ_BOUNDS = {
  //   north: 41.3576,
  //   south: 38.9285,
  //   west: -75.5593,
  //   east: -73.8937
  // };

  // Maharashtra approximate boundaries
  NJ_BOUNDS = {
    north: 22.0, // northern latitude
    south: 15.6, // southern latitude
    west: 72.6, // western longitude
    east: 80.9 // eastern longitude
  };

  /**
   * @description Flag indicating if the map has been initialized.
   * @type {boolean}
   */
  mapInitialized = false;

  /**
   * @description Leaflet map instance.
   * @type {Object}
   */
  map;
  /**
   * @description Leaflet marker instance.
   * @type {Object}
   */
  marker;
  /**
   * @description Debounce timer for search input.
   * @type {number}
   */
  searchDebounce;

  /**
   * @description Connected callback lifecycle hook.
   * @type {void}
   */
  connectedCallback() {
    if (this.mapInitialized) return;
    this.mapInitialized = true;

    Promise.all([
      loadScript(this, leaflet + "/leaflet.js"),
      loadStyle(this, leaflet + "/leaflet.css")
    ])
      .then(() => {
        this.initializeMap();
      })
      .catch((error) => {
        this.error = "Error loading Leaflet libraries: " + error.message;
      });
  }

  /**
   * @description Initialize the Leaflet map.
   * @type {void}
   */
  initializeMap() {
    const mapContainer = this.template.querySelector(".map-container");
    if (!mapContainer) return;

    mapContainer.style.height = "500px";

    // Initialize map centered on New Jersey
    this.map = L.map(mapContainer).setView([40.0583, -74.4057], 8);

    // Add tile layer
    /* global L */

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors"
    }).addTo(this.map);

    // Fix Leaflet marker icons
    this.fixMarkerPaths();

    // Add draggable marker
    this.marker = L.marker([40.0583, -74.4057], {
      draggable: true,
      title: "Drag to select location"
    })
      .addTo(this.map)
      .bindPopup("Drag me to select location");

    // Marker drag handlers
    this.marker.on("dragstart", () => {
      this.isLoading = true;
      this.address = "";
      this.error = "";
    });

    this.marker.on("dragend", (e) => {
      const { lat, lng } = e.target.getLatLng();
      this.validateAndFetchAddress(lat, lng);
    });

    // Click handler to update position
    this.map.on("click", (e) => {
      this.marker.setLatLng(e.latlng);
      this.validateAndFetchAddress(e.latlng.lat, e.latlng.lng);
    });

    // Initialize with empty address
    this.address = "";
  }

  /**
   * @description Validate and fetch address for the given coordinates.
   * @type {void}
   */
  validateAndFetchAddress(lat, lng) {
    // Check if location is within New Jersey bounds
    this.showInitial = false; //  Hide neutral once user interacts
    this.isNewJerseyLocation = this.isLocationInNewJersey(lat, lng);

    if (!this.isNewJerseyLocation) {
      this.error = "Please select a location within New Jersey";
      this.address = "Location outside New Jersey";
      this.searchTerm = ""; // Clear search term if outside NJ
      this.isLoading = false;
      return;
    }

    this.fetchAddress(lat, lng);
  }

  isLocationInNewJersey(lat, lng) {
    return (
      lat >= this.NJ_BOUNDS.south &&
      lat <= this.NJ_BOUNDS.north &&
      lng >= this.NJ_BOUNDS.west &&
      lng <= this.NJ_BOUNDS.east
    );
  }

  /**
   * @description Handle search input changes.
   * @type {void}
   */
  handleSearchInput(event) {
    this.searchTerm = event.target.value;

    // Clear previous debounce timer
    clearTimeout(this.searchDebounce);

    // Only search if at least 3 characters
    if (this.searchTerm && this.searchTerm.trim().length >= 3) {
      this.isLoading = true;
      this.error = "";
      this.showInitial = false; //  User typed → hide neutral

      // Add debounce to prevent too many API calls
      //eslint-disable-next-line
      this.searchDebounce = setTimeout(() => {
        this.performSearch();
      }, 100);
    } else {
      this.suggestions = [];
    }
  }

  /**
   * @description Perform location search.
   * @type {void}
   */
  performSearch() {
    fetchLocationData({ q: this.searchTerm.trim() })
      .then((data) => {
        const result = JSON.parse(data);
        this.suggestions = result.results || [];
      })
      .catch((error) => {
        
        this.suggestions = [];
        this.error = "Error searching for locations";
      })
      .finally(() => {
        this.isLoading = false;
      });
  }

  /**
   * @description Fix Leaflet marker icon paths.
   * @type {void}
   */
  fixMarkerPaths() {
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: leaflet + "/images/marker-icon-2x.png",
      iconUrl: leaflet + "/images/marker-icon.png",
      shadowUrl: leaflet + "/images/marker-shadow.png"
    });
  }

  /**
   * @description Copy the address to the clipboard.
   * @type {void}
   */
  copyAddressToClipboard() {
    if (!this.address) return;

    navigator.clipboard
      .writeText(this.address)
      .then(() => {
        this.dispatchEvent(
          new ShowToastEvent({
            title: "Success",
            message: "Address copied to clipboard",
            variant: "success"
          })
        );
      })
      .catch((err) => {
        this.dispatchEvent(
          new ShowToastEvent({
            title: "Error copying address",
            message: err.message,
            variant: "error"
          })
        );
      });
  }

  /**
   * @description Handle current location button click.
   * @type {void}
   */
  handleCurrentLocation() {
    if (!navigator.geolocation) {
      this.dispatchEvent(
        new ShowToastEvent({
          title: "Geolocation not supported",
          message: "Your browser does not support current location",
          variant: "error"
        })
      );
      return;
    }

    this.isLoading = true;
    this.showInitial = false;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        

        // Validate NJ bounds
        if (!this.isLocationInNewJersey(lat, lng)) {
          this.error = "You are outside New Jersey";
          this.address = "Location outside New Jersey";
          this.isNewJerseyLocation = false;
          this.isLoading = false;
          return;
        }

        // Move map + marker
        this.map.setView([lat, lng], 14);
        this.marker.setLatLng([lat, lng]);

        // Fetch address + publish
        this.validateAndFetchAddress(lat, lng);
      },
      (error) => {
        this.isLoading = false;
        this.dispatchEvent(
          new ShowToastEvent({
            title: "Error getting location",
            message: error.message,
            variant: "error"
          })
        );
      }
    );
  }

  /**
   * @description Fetch address for given coordinates using Apex.
   * @type {void}
   */
  fetchAddress(lat, lng) {
    this.isLoading = true;
    getAddressFromCoordinates({ latitude: lat, longitude: lng })
      .then((result) => {
        this.address = result;
        this.error = "";
        this.searchTerm = result;

        // Publish address to other components
        publish(this.messageContext, ADDRESS_CHANNEL, {
          address: this.address
        });
      })
      .catch((error) => {
        this.error =
          "Error fetching address: " + (error.body?.message || error.message);
        this.address = "Could not determine address";
        this.searchTerm = "";
      })
      .finally(() => {
        this.isLoading = false;
      });
  }

  /**
   * @description Handle suggestion click from the dropdown.
   * @type {void}
   */
  handleSuggestionClick(event) {
    const index = event.currentTarget.dataset.index;
    const selected = this.suggestions[index];
    if (!selected) return;
    const { lat, lng } = selected.geometry;
    this.showInitial = false; // user picked suggestion

    if (!this.isLocationInNewJersey(lat, lng)) {
      this.error = "Please select a location within New Jersey";
      this.address = "Location outside New Jersey";
      this.isNewJerseyLocation = false;
      this.searchTerm = "";
      return;
    }

    this.map.setView([lat, lng], 16);
    this.marker.setLatLng([lat, lng]);
    this.address = selected.formatted || "Address not available";
    this.error = "";
    this.isNewJerseyLocation = true;
    this.suggestions = [];
    this.searchTerm = selected.formatted;

    // Publish address to Case Form
    publish(this.messageContext, ADDRESS_CHANNEL, { address: this.address });
  }
}