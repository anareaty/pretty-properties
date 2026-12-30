import { moment, Platform } from "obsidian";
import PrettyPropertiesPlugin from "src/main";
import { computeFormattedValue, getPropertyFormatObj, setOverlayContent } from "./updatePropertyFormattings";
import { DateInputPropertyWidgetComponent } from "src/patches/patchWidgets";



export const updateDateInput = (input: HTMLInputElement | HTMLDivElement, plugin: PrettyPropertiesPlugin, rendered?: DateInputPropertyWidgetComponent) => {
	let parent = input.parentElement

	if (parent?.classList.contains("date-input")) {
		parent = parent.parentElement
	}

	if (input instanceof HTMLInputElement) {
		parent?.setAttribute("data-property-date-value", input.value)
	}

	let grandParent = parent?.parentElement
	let value = parent?.getAttribute("data-property-date-value") || ""

	if (!grandParent) return


	let sourcePath = grandParent.getAttribute("data-source-path") || ""

	let propKey = grandParent.getAttribute("data-property-key")
	let propName

	if (propKey) {
		propName = plugin.app.metadataTypeManager.getPropertyInfo(propKey.toLowerCase())?.name || propKey
	}
	
	if (!propName) {
		propName = grandParent.getAttribute("data-property") || ""
		propName = propName?.replace("note.", "")
	}

	if (!propName) return

	

	let propertyFormatObj = getPropertyFormatObj(propName, value, plugin)






	let customDateFormat = plugin.settings.customDateFormat


	if (parent?.instanceOf(HTMLElement)) {
		let isBase = parent.classList.contains("bases-table-cell")
		let existingCustomDateElement = parent.querySelector(".custom-date")

		
		let allowedRenderCustomDate = !isBase || plugin.settings.enableCustomDateFormatInBases
		let needRenderCustomDate = plugin.settings.enableCustomDateFormat && customDateFormat && allowedRenderCustomDate
		let needCustomOverlay = needRenderCustomDate || propertyFormatObj.format

		if (value && needCustomOverlay) {

			

			



			let customDate = ""

			if (propertyFormatObj.format) {
				customDate = computeFormattedValue(plugin, propName, propertyFormatObj.format, value, sourcePath)
			} else if (customDateFormat) {
				customDate = moment(value).format(customDateFormat);
			}




			if (existingCustomDateElement?.instanceOf(HTMLElement) &&
				existingCustomDateElement.textContent != customDate && 
				customDate != "Invalid date") {



				//existingCustomDateElement.textContent = customDate
				existingCustomDateElement.empty()


				setOverlayContent(customDate, propertyFormatObj.textFormat, existingCustomDateElement, grandParent, plugin)



				



				parent.classList.add("has-custom-date")
				grandParent.classList.add("has-custom-date")
				
			} else if (!existingCustomDateElement && customDate != "Invalid date") {
				let customDateEl = createSpan()
				customDateEl.classList.add("custom-date")
				setOverlayContent(customDate, propertyFormatObj.textFormat, customDateEl, grandParent, plugin)

				customDateEl.onpointerdown = (e) => {

					// Currently don't work correctly on mobile, need investigate
					if (Platform.isMobile) return

					if (input.classList.contains("date-input")) {
						// New version
						rendered?.dateInput?.handleMouseDown(e)

					} else if (input instanceof HTMLInputElement) {

						// Input context can be lost after reloading, so we need to find it again
						if (!input.isConnected) {
							input = parent.querySelector("input") || input
						}

						if (input instanceof HTMLInputElement) {
							input.focus()
							input.showPicker()
						}
					}
				}


				if (input.classList.contains("date-input-native")) {
					input.parentElement?.before(customDateEl)
				} else {
					input.after(customDateEl)
				}
				parent.classList.add("has-custom-date")
				grandParent.classList.add("has-custom-date")
	
			} else if (existingCustomDateElement && customDate == "Invalid date") {
				existingCustomDateElement.textContent = ""
				parent.classList.remove("has-custom-date")
				grandParent.classList.remove("has-custom-date")
			}

		} else {
			parent.classList.remove("has-custom-date")
			grandParent.classList.remove("has-custom-date")
		}

		
		if (value) {
			let currentTime = moment().toISOString(true).slice(0, 10);
			if (currentTime == value) {
				parent.setAttribute("data-relative-date", "present");
			} else if (currentTime > value) {
				parent.setAttribute("data-relative-date", "past");
			} else {
				parent.setAttribute("data-relative-date", "future");
			}
			grandParent?.classList.remove("is-empty")
		} else {
			parent.setAttribute("data-relative-date", "none");
			grandParent?.classList.add("is-empty")
		}

		
	}
}



export const updateDateTimeInput = (input: HTMLInputElement | HTMLDivElement, plugin: PrettyPropertiesPlugin, rendered?: DateInputPropertyWidgetComponent) => {
	let parent = input.parentElement

	if (parent?.classList.contains("date-input")) {
		parent = parent.parentElement
	}

	if (input instanceof HTMLInputElement) {
		parent?.setAttribute("data-property-date-value", input.value)
	}

	let grandParent = parent?.parentElement
	let value = parent?.getAttribute("data-property-date-value") || ""

	if (!grandParent) return

	let sourcePath = grandParent.getAttribute("data-source-path") || ""

	let propKey = grandParent.getAttribute("data-property-key")

	let propName
	if (propKey) {
		propName = plugin.app.metadataTypeManager.getPropertyInfo(propKey.toLowerCase())?.name || propKey
	}
	if (!propName) {
		propName = grandParent.getAttribute("data-property") || ""
		propName = propName?.replace("note.", "")
	}


	if (!propName) return

	

	let propertyFormatObj = getPropertyFormatObj(propName, value, plugin)






	let customDateTimeFormat = plugin.settings.customDateTimeFormat

	if (parent?.instanceOf(HTMLElement)) {
		let isBase = parent.classList.contains("bases-table-cell")
		let existingCustomDateElement = parent.querySelector(".custom-date")

		let allowedRenderCustomDate = !isBase || plugin.settings.enableCustomDateFormatInBases
		let needRenderCustomDate = plugin.settings.enableCustomDateFormat && customDateTimeFormat && allowedRenderCustomDate
		let needCustomOverlay = needRenderCustomDate || propertyFormatObj.format

		if (value && needCustomOverlay) {


			let customDate = ""

			if (propertyFormatObj.format) {
				customDate = computeFormattedValue(plugin, propName, propertyFormatObj.format, value, sourcePath)
			} else if (customDateTimeFormat) {
				customDate = moment(value).format(customDateTimeFormat);
			}


			
			if (existingCustomDateElement?.instanceOf(HTMLElement) && 
				existingCustomDateElement.textContent != customDate && 
				customDate != "Invalid date") {
	
				//existingCustomDateElement.textContent = customDate
				existingCustomDateElement.empty()


				setOverlayContent(customDate, propertyFormatObj.textFormat, existingCustomDateElement, grandParent, plugin)

				parent.classList.add("has-custom-date")
				grandParent.classList.add("has-custom-date")
				
			} else if (!existingCustomDateElement && customDate != "Invalid date") {
				let customDateEl = createSpan()
				customDateEl.classList.add("custom-date")
				setOverlayContent(customDate, propertyFormatObj.textFormat, customDateEl, grandParent, plugin)

				customDateEl.onpointerdown = (e) => {

					// Currently don't work correctly on mobile, need investigate
					if (Platform.isMobile) return
					
					if (input.classList.contains("date-input")) {
						// New version
						rendered?.dateInput?.handleMouseDown(e)
					} else if (input instanceof HTMLInputElement) {

						// Input context can be lost after reloading, so we need to find it again
						if (!input.isConnected) {
							input = parent.querySelector("input") || input
						}

						if (input instanceof HTMLInputElement) {
							input.focus()
							input.showPicker()
						}
					}
				}




				if (input.classList.contains("date-input-native")) {
					input.parentElement?.before(customDateEl)
				} else {
					input.after(customDateEl)
				}
				parent.classList.add("has-custom-date")
				grandParent.classList.add("has-custom-date")
	
			} else if (existingCustomDateElement && customDate == "Invalid date") {
				existingCustomDateElement.textContent = ""
				parent.classList.remove("has-custom-date")
				grandParent.classList.remove("has-custom-date")
			}
		}  else {
			parent.classList.remove("has-custom-date")
			grandParent.classList.remove("has-custom-date")
		}

		if (value) {
			let currentTime = moment().toISOString(true).slice(0, 16);
			value = value.slice(0, 16);
			if (currentTime == value) {
				parent.setAttribute("data-relative-date", "present");
			} else if (currentTime > value) {
				parent.setAttribute("data-relative-date", "past");
			} else {
				parent.setAttribute("data-relative-date", "future");
			}
			grandParent?.classList.remove("is-empty")
		} else {
			parent.setAttribute("data-relative-date", "none");
			grandParent?.classList.add("is-empty")
		}

		
	}
}






export const updateDateEl = (date: Date, dateEl: HTMLElement, type: string, plugin: PrettyPropertiesPlugin) => {
	let customDateFormat = plugin.settings.customDateFormat

	if (type == "datetime") {
		customDateFormat = plugin.settings.customDateTimeFormat
	} 

	let momentDate = moment(date)
	
	if (plugin.settings.enableCustomDateFormat && plugin.settings.enableCustomDateFormatInBases && customDateFormat) {
		let formattedDate = momentDate.format(customDateFormat)
		dateEl.empty()
		dateEl.append(formattedDate)
	}

	let parent = dateEl.parentElement
	let value = momentDate.toISOString(true).slice(0, 10)
	let currentTime = moment().toISOString(true).slice(0, 10)
	if (currentTime == value) {
		parent?.setAttribute("data-relative-date", "present");
	} else if (currentTime > value) {
		parent?.setAttribute("data-relative-date", "past");
	} else {
		parent?.setAttribute("data-relative-date", "future");
	}
}