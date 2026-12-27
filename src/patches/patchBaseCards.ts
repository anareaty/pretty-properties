import PrettyPropertiesPlugin from "src/main";
import { updateDateEl, updateDateInput, updateDateTimeInput } from "src/updates/updateDates";
import { updateCardLongtext, updateValueListElement } from "src/updates/updatePills";
import { around, dedupe } from "monkey-around";
import { BasesPluginInstance } from "@obsidian-typings/obsidian-public-latest";
import { BasesView, BasesViewRegistration } from "obsidian";


interface Bases extends BasesPluginInstance {
    registrations: {cards: BasesViewRegistration}
}

export type CardProp = {
    prop: string
    lineEl: HTMLElement
    renderer: {
        value: {
            date: Date
        }
    }
    pp_patched: boolean
    render: () => void
}

export interface CardsBasesView extends BasesView {
    updateVirtualDisplay: () => void
    items: {
        props: CardProp[]
    }[],
    pp_patched: boolean
}

export const patchBaseCards = (plugin: PrettyPropertiesPlugin) => {
    let bases = plugin.app.internalPlugins.getEnabledPluginById("bases") as Bases
    if (!bases) return

    plugin.patches.uninstallPPBaseCardsPatch = around(bases.registrations.cards, {
        factory(oldFactory) {
            return dedupe("pp-patch-base-cards-around-key", oldFactory, (...args) => {
            let view = oldFactory && oldFactory.apply(this, args) as CardsBasesView


            if (!view.pp_patched) {
                view.pp_patched = true
                let old_view_updateVirtualDisplay = view.updateVirtualDisplay

                view.updateVirtualDisplay = (...args2) => {
                    let update = old_view_updateVirtualDisplay.call(view)
                    if (!plugin._loaded) {
                        let ppPlugin = plugin.app.plugins.getPlugin("pretty-properties") as PrettyPropertiesPlugin | null
                        if (ppPlugin) plugin = ppPlugin
                    }
                    if (plugin._loaded) {
                        processBaseCardProperties(view, plugin)
                    }
                    return update
                }
            }

            return view
            })
        }
    })
    
}



export const processBaseCardProperties = (view: CardsBasesView, plugin: PrettyPropertiesPlugin) => {

    for (let item of view.items) {
        for (let property of item.props) {
            if (!property.pp_patched) {
                property.pp_patched = true
                let old_property_render = property.render
                property.render = (...args2) => {
                    let rendered = old_property_render.call(property, ...args2)
                    if (!plugin._loaded) {
                        let ppPlugin = plugin.app.plugins.getPlugin("pretty-properties") as PrettyPropertiesPlugin | null
                        if (ppPlugin) plugin = ppPlugin
                    }
                    if (plugin._loaded) {
                        processBaseCardProperty(property, plugin)
                    }
                    return rendered
                }
            }
            processBaseCardProperty(property, plugin)
        }
    }
}


export const processBaseCardProperty = (property: CardProp, plugin: PrettyPropertiesPlugin) => {
    let prop = property.prop

    if (prop == "note.tags" || prop == "file.tags" || prop.startsWith("formula.")) {
        let elements = property.lineEl.querySelectorAll("a.tag")
        for (let el of elements) {
            if (el?.instanceOf(HTMLElement)) {
                updateValueListElement(el, "tags", "tag", plugin)
            }
        }
    }

    else if (prop.startsWith("note.")) {
        let propName = prop.replace("note.", "")
        let type = plugin.app.metadataTypeManager.getPropertyInfo(propName)?.widget

        if (type == "multitext" || type == "aliases") {
            let elements = property.lineEl.querySelectorAll(".value-list-element")
            for (let el of elements) {
                if (el?.instanceOf(HTMLElement)) {
                    updateValueListElement(el, propName, "multiselect-pill", plugin)
                }
            }
        } 
        
        else if (type == "text") {
            let el = property.lineEl
            updateCardLongtext(el, propName, plugin);
        } 

        else if (type == "date") {
            let input = property.lineEl.querySelector("input");
            let dateEl = property.lineEl.querySelector("span.date-value")

            if (input?.instanceOf(HTMLInputElement)) {
                updateDateInput(input, plugin)

            } else if (dateEl instanceof HTMLElement) {
                let date = property.renderer.value.date
                updateDateEl(date, dateEl, type, plugin)
            }
        }

        else if (type == "datetime") {
            let input = property.lineEl.querySelector("input");
            let dateEl = property.lineEl.querySelector("span.date-value")
            if (input?.instanceOf(HTMLInputElement)) {
                updateDateTimeInput(input, plugin)
            } else if (dateEl instanceof HTMLElement) {
                let date = property.renderer.value.date
                updateDateEl(date, dateEl, type, plugin)
            }
        }
    } 
}