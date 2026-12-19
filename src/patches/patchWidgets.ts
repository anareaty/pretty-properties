
import PrettyPropertiesPlugin from "src/main"
import { updateLongtext, updateMultiselectPill, updateNumberWidget, updateTagPill } from "src/updates/updatePills"
import { updateDateInput, updateDateTimeInput } from "src/updates/updateDates"
import { around, dedupe } from "monkey-around";
import { AliasesPropertyWidgetComponent, MultitextPropertyWidgetComponent, PropertyWidgetComponentBase, TagsPropertyWidgetComponent, TextPropertyWidgetComponent, TypeInfo } from "@obsidian-typings/obsidian-public-latest";
import { updateHiddenCSSClasses } from "src/updates/updateHiddenProperties";
import { updateSelectButton } from "src/updates/updateSelectButton";


type WidgetArgs = [
  HTMLElement, 
  string | number | boolean | string[] | null | undefined, {
    key: string;
    sourcePath: string;
}]


interface MetadataTypeManagerOld {
  getTypeInfo: (obj: {key: string, value: unknown}) => TypeInfo
}


export interface DateInputPropertyWidgetComponent {
  dateInput: {
    dateString: string
    handleMouseDown: (e: MouseEvent) => void
    setSelectedIndex: (num: number) => void
  }
}



export const updateWidgets = (type: string, rendered: PropertyWidgetComponentBase, args: WidgetArgs, plugin: PrettyPropertiesPlugin) => {

  let el = args[0]
  let propName = args[2].key;
  let sourcePath = args[2].sourcePath;
  let value = args[1]
  let parent = el.parentElement


  let valueOldVersion = value as unknown
  if (valueOldVersion && typeof valueOldVersion == "object" && "value" in valueOldVersion) {
    value = valueOldVersion.value as string | number | boolean | string[] | null | undefined
  }

  if (!parent?.instanceOf(HTMLElement)) return
  parent.setAttribute("data-source-path", sourcePath)



  if (type == "multitext" || type == "aliases") {
    let renderedTyped = rendered as MultitextPropertyWidgetComponent | AliasesPropertyWidgetComponent
    let elements = renderedTyped?.multiselect.elements

    if (elements.length == 0) {
      parent?.classList.add("is-empty")
    } else {
      parent?.classList.remove("is-empty")
    }
    for (let element of elements) {
      updateMultiselectPill(element, propName, plugin)
    }
  }



  if (type == "tags") {
    let renderedTyped = rendered as TagsPropertyWidgetComponent
    let elements = renderedTyped?.multiselect.elements
    if (elements.length == 0) {
      parent?.classList.add("is-empty")
    } else {
      parent?.classList.remove("is-empty")
    }

    for (let element of elements) {
      updateTagPill(element, plugin)
    }
  }



  if (type == "date") {
    
    let input = el.querySelector("input")
    let dateDiv = el.querySelector("div.date-input")

    if (value) {
      el.setAttribute("data-property-date-value", value.toString())
    }
    

    if (input) {
      // Old version
      updateDateInput(input, plugin)
      input.onchange = () => {
        updateDateInput(input, plugin);
      };
      input.onblur = () => {
        updateDateInput(input, plugin);
      };
    } else if (dateDiv instanceof HTMLDivElement) {

      // New version

      let renderedTyped = rendered as unknown as DateInputPropertyWidgetComponent

      let segments = dateDiv.querySelectorAll(".date-input-segment")


      for (let segment of segments) {
        if (segment.instanceOf(HTMLElement)) {
          segment.onblur = () => {
            el.setAttribute("data-property-date-value", renderedTyped.dateInput.dateString)
            updateDateInput(dateDiv, plugin, renderedTyped)
            
          }
        }
      }

      updateDateInput(dateDiv, plugin, renderedTyped)
    }
  }



  if (type == "datetime") {
    let input = el.querySelector("input");
    let dateDiv = el.querySelector("div.date-input")

    if (value) {
      el.setAttribute("data-property-date-value", value.toString())
    }

    if (input) {
      updateDateTimeInput(input, plugin)
      input.onchange = () => {
        updateDateTimeInput(input, plugin);
      };
      input.onblur = () => {
        updateDateTimeInput(input, plugin);
      };
    } else if (dateDiv instanceof HTMLDivElement) {

      // New version

      let renderedTyped = rendered as unknown as DateInputPropertyWidgetComponent

      let segments = dateDiv.querySelectorAll(".date-input-segment")

      for (let segment of segments) {
        if (segment.instanceOf(HTMLElement)) {
          segment.onblur = () => {
            el.setAttribute("data-property-date-value", renderedTyped.dateInput.dateString)
            updateDateTimeInput(dateDiv, plugin, renderedTyped)            
          }
        }
      }

      updateDateTimeInput(dateDiv, plugin, renderedTyped)
    }
    
  }



  if (type == "number") {
    let input = el.querySelector("input");
    if (input) {
      updateNumberWidget(propName, input.value, parent, sourcePath, plugin)
      input.onchange = () => {
        updateNumberWidget(propName, input.value, parent, sourcePath, plugin);
      };
    }
  }



  if (type == "text") {

    let textRendered = rendered as TextPropertyWidgetComponent

    let longText = textRendered.inputEl

    const checkAndUpdateLongText = () => {
      let link = el.querySelector(".metadata-link");
      if (longText.parentElement) {
          const isEditing = longText.matches(":focus") || longText.contains(document.activeElement);
          if (!isEditing) {
            updateLongtext(longText, plugin, propName);
          }
      } else if (link) {
        parent?.classList.remove("is-empty")
        let linkEl = link.querySelector(".metadata-link-inner")
        if (linkEl instanceof HTMLElement && (linkEl.classList.contains("internal-link") || linkEl.classList.contains("external-link"))) {
          updateSelectButton(linkEl, propName, sourcePath, plugin);
        } 
      }
    }

    checkAndUpdateLongText()

    let old_onblur = longText.onblur?.bind(longText)

    longText.onblur = (ev: FocusEvent) => {
      if (old_onblur) {
        old_onblur(ev)
      }
      checkAndUpdateLongText()
    }



    if (propName == plugin.settings.bannerProperty) {
      el.classList.add("banner-property-value")
    }

    if (propName == plugin.settings.iconProperty) {
      el.classList.add("icon-property-value")
    }

    if (propName == plugin.settings.coverProperties[0]?.property) {
      el.classList.add("cover-property-value")
    }
  }



  if (type == "unknown") {
    let input = el.querySelector(".mod-unknown")
    if (input?.instanceOf(HTMLElement) && input.textContent == "null") {
      parent?.classList.add("is-empty")
    } else {
      parent?.classList.remove("is-empty")
    }
  }


  if (type == "checkbox") {
    let input = el.querySelector(".metadata-input-checkbox")
    if (input?.instanceOf(HTMLElement)) {
      let indeterminate = input.getAttribute("data-indeterminate")
      if (indeterminate == "true") {
        parent?.classList.add("is-empty")
      } else {
        parent?.classList.remove("is-empty")
      }
      input.onchange = () => {
        let indeterminate = input.getAttribute("data-indeterminate");
        if (indeterminate == "true") {
          parent?.classList.add("is-empty")
        } else {
          parent?.classList.remove("is-empty")
        }
      };
    }
  }


  updateHiddenCSSClasses(parent, propName, plugin)  
}





export const patchPropertyWidgets = (plugin: PrettyPropertiesPlugin) => {
  let metadataTypeManager = plugin.app.metadataTypeManager
  let widgets = metadataTypeManager.registeredTypeWidgets
  let unknownWidget

  if (metadataTypeManager.getWidget) {
    unknownWidget = metadataTypeManager.getWidget(" ");
  } else {
    let metadataTypeManagerOldVersion = metadataTypeManager as unknown as MetadataTypeManagerOld
    unknownWidget = metadataTypeManagerOldVersion.getTypeInfo({key: " ", value: "unknown"}).inferred
  }

  widgets.unknown = unknownWidget;
  plugin.patches.uninstallWidgetPatch = {}

  for (let type in widgets) {
      let widget = widgets[type]
      if (!widget) continue








      plugin.patches.uninstallWidgetPatch[type] = around(widget, {
        render(oldRender) {

          
          return dedupe("pp-patch-widgets-around-key", oldRender, (...args) => {
            let rendered = oldRender && oldRender.apply(this, args)
            let widgetArgs = args as WidgetArgs


        


        
            updateWidgets(type, rendered, widgetArgs, plugin)

            if (type == "multitext" || type == "tags" || type == "aliases") {
              let multiRendered = rendered as MultitextPropertyWidgetComponent
              const multiselect = multiRendered.multiselect
              const untypedMultiselect = (multiselect as unknown) as Record<string, unknown>
              const old_renderValues = untypedMultiselect.renderValues as (...args: unknown[]) => unknown

              multiselect.renderValues = (...args2) => {
                old_renderValues.call(multiselect, ...args2)
                updateWidgets(type, rendered, widgetArgs, plugin)
                return undefined
              }
            }



            




            return rendered
          })
        }
    })
  }
}
